import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization, OrganizationLevel } from '../entities/organization.entity';
import { User } from '../entities/user.entity';
import { AuditLogService } from './audit-log.service';
import { AuditAction, AuditResource } from '../entities/audit-log.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private auditLogService: AuditLogService,
  ) {}

  async findAll(user: User): Promise<Organization[]> {
    // Get user's role to determine access level
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const hasAdminAccess = userRoleNames.includes('owner') || userRoleNames.includes('admin');

    if (hasAdminAccess) {
      // Admin/Owner users can see all organizations in their hierarchy
      const hierarchyIds = await this.getOrganizationHierarchy(user.organizationId);
      return this.organizationRepository.find({
        where: hierarchyIds.map(id => ({ id })),
        relations: ['users'],
        order: { createdAt: 'DESC' },
      });
    } else {
      // Regular users can only see their own organization
      return this.organizationRepository.find({
        where: { id: user.organizationId },
        relations: ['users'],
      });
    }
  }

  async findOne(id: string, user: User): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { id },
      relations: ['users', 'children'],
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Check if user has access to this organization
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const hasAdminAccess = userRoleNames.includes('owner') || userRoleNames.includes('admin');

    if (!hasAdminAccess) {
      // Regular users can only access their own organization
      const hierarchyIds = await this.getOrganizationHierarchy(user.organizationId);
      if (!hierarchyIds.includes(id)) {
        throw new ForbiddenException('Access denied to this organization');
      }
    }

    return organization;
  }

  async create(createOrgDto: {
    name: string;
    description?: string;
    parentId?: string;
  }, user: User): Promise<Organization> {
    // Only owner/admin can create organizations
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    if (!userRoleNames.includes('owner') && !userRoleNames.includes('admin')) {
      throw new ForbiddenException('Only owner and admin users can create organizations');
    }

    // Determine level based on parentId
    const level = createOrgDto.parentId ? OrganizationLevel.CHILD : OrganizationLevel.PARENT;

    const organization = this.organizationRepository.create({
      name: createOrgDto.name,
      description: createOrgDto.description,
      level,
      parentId: createOrgDto.parentId,
    });

    const savedOrg = await this.organizationRepository.save(organization);

    // Audit log the organization creation
    await this.auditLogService.logAction(
      AuditAction.CREATE,
      AuditResource.ORGANIZATION,
      savedOrg.id,
      user,
      null,
      savedOrg,
      `Created organization "${savedOrg.name}"`,
    );

    return savedOrg;
  }

  async update(id: string, updateOrgDto: {
    name?: string;
    description?: string;
  }, user: User): Promise<Organization> {
    const organization = await this.findOne(id, user);
    const oldOrgData = { ...organization };

    // Only owner/admin can update organizations
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    if (!userRoleNames.includes('owner') && !userRoleNames.includes('admin')) {
      throw new ForbiddenException('Only owner and admin users can update organizations');
    }

    Object.assign(organization, updateOrgDto);
    const savedOrg = await this.organizationRepository.save(organization);

    // Audit log the organization update
    await this.auditLogService.logAction(
      AuditAction.UPDATE,
      AuditResource.ORGANIZATION,
      savedOrg.id,
      user,
      oldOrgData,
      savedOrg,
      `Updated organization "${savedOrg.name}"`,
    );

    return savedOrg;
  }

  async remove(id: string, user: User): Promise<void> {
    const organization = await this.findOne(id, user);
    const orgData = { ...organization };

    // Only owner can delete organizations
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    if (!userRoleNames.includes('owner')) {
      throw new ForbiddenException('Only owner users can delete organizations');
    }

    // Check if organization has users
    if (organization.users && organization.users.length > 0) {
      throw new ForbiddenException('Cannot delete organization with active users');
    }

    await this.organizationRepository.remove(organization);

    // Audit log the organization deletion
    await this.auditLogService.logAction(
      AuditAction.DELETE,
      AuditResource.ORGANIZATION,
      id,
      user,
      orgData,
      null,
      `Deleted organization "${organization.name}"`,
    );
  }

  /**
   * Get all organization IDs in the hierarchy (current org + all child orgs)
   */
  async getOrganizationHierarchy(organizationId: string): Promise<string[]> {
    const hierarchyIds = [organizationId];

    const findChildren = async (parentId: string) => {
      const children = await this.organizationRepository.find({
        where: { parentId },
      });

      for (const child of children) {
        hierarchyIds.push(child.id);
        await findChildren(child.id);
      }
    };

    await findChildren(organizationId);
    return hierarchyIds;
  }

  /**
   * Get organization tree structure
   */
  async getOrganizationTree(user: User): Promise<any> {
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const hasAdminAccess = userRoleNames.includes('owner') || userRoleNames.includes('admin');

    if (!hasAdminAccess) {
      // Regular users only see their own organization
      const org = await this.organizationRepository.findOne({
        where: { id: user.organizationId },
        relations: ['users'],
      });
      return org ? this.buildTreeNode(org) : null;
    }

    // Admin/Owner users see the full hierarchy
    const rootOrg = await this.organizationRepository.findOne({
      where: { level: OrganizationLevel.PARENT, id: user.organizationId },
      relations: ['users'],
    });

    if (!rootOrg) {
      // If user's org is already a child, find the root
      const userOrg = await this.organizationRepository.findOne({
        where: { id: user.organizationId },
        relations: ['users'],
      });

      if (userOrg?.parentId) {
        const parentOrg = await this.organizationRepository.findOne({
          where: { id: userOrg.parentId },
          relations: ['users'],
        });
        return parentOrg ? this.buildTreeNode(parentOrg) : null;
      }

      return userOrg ? this.buildTreeNode(userOrg) : null;
    }

    return this.buildTreeNode(rootOrg);
  }

  private async buildTreeNode(organization: Organization): Promise<any> {
    const children = await this.organizationRepository.find({
      where: { parentId: organization.id },
      relations: ['users'],
    });

    const childNodes = await Promise.all(
      children.map(child => this.buildTreeNode(child))
    );

    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      level: organization.level,
      userCount: organization.users?.length || 0,
      children: childNodes,
    };
  }
}
