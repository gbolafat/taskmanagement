import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization, OrganizationLevel } from '../entities/organization.entity';
import { Role, RoleType } from '../entities/role.entity';
import { Permission, PermissionAction, PermissionResource } from '../entities/permission.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class DatabaseSeedingService {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private permissionRepository: Repository<Permission>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async seedDatabase() {
    try {
      console.log('🌱 Starting database seeding...');

      // Create organization
      const organization = await this.createOrganization();

      // Create permissions
      const permissions = await this.createPermissions();

      // Create roles with permissions
      const roles = await this.createRoles(permissions);

      // Create demo users
      await this.createUsers(organization, roles);

      console.log('✅ Database seeding completed successfully!');
    } catch (error) {
      console.error('❌ Database seeding failed:', error);
    }
  }

  private async createOrganization(): Promise<Organization> {
    // Check if organizations already exist
    const existingOrgs = await this.organizationRepository.find();
    if (existingOrgs.length > 0) {
      console.log('📍 Organizations already exist');
      return existingOrgs[0]; // Return the first (parent) organization
    }

    console.log('🏗️ Creating organization hierarchy...');

    // Create parent organization
    const parentOrg = this.organizationRepository.create({
      name: 'TechCorp Inc.',
      description: 'Parent company for TechCorp organization',
      level: OrganizationLevel.PARENT,
    });

    const savedParentOrg = await this.organizationRepository.save(parentOrg);
    console.log('🏢 Created parent organization:', savedParentOrg.name);

    // Create child organizations
    const childOrgsData = [
      {
        name: 'Engineering Department',
        description: 'Software development and engineering team',
        level: OrganizationLevel.CHILD,
        parentId: savedParentOrg.id,
      },
      {
        name: 'Marketing Department',
        description: 'Marketing and sales team',
        level: OrganizationLevel.CHILD,
        parentId: savedParentOrg.id,
      },
      {
        name: 'HR Department',
        description: 'Human resources and administration',
        level: OrganizationLevel.CHILD,
        parentId: savedParentOrg.id,
      }
    ];

    const savedChildOrgs: Organization[] = [];
    for (const orgData of childOrgsData) {
      const childOrg = this.organizationRepository.create(orgData);
      const savedChildOrg = await this.organizationRepository.save(childOrg);
      savedChildOrgs.push(savedChildOrg);
      console.log('🏢 Created child organization:', savedChildOrg.name);
    }

    console.log('✅ Organization hierarchy created successfully!');
    console.log('📊 Hierarchy: TechCorp Inc. (Parent)');
    savedChildOrgs.forEach(org => {
      console.log(`  └─ ${org.name} (Child)`);
    });

    return savedParentOrg;
  }

  private async createPermissions(): Promise<Permission[]> {
    const permissionsData = [
      // Task permissions
      { action: PermissionAction.CREATE, resource: PermissionResource.TASK, description: 'Create tasks' },
      { action: PermissionAction.READ, resource: PermissionResource.TASK, description: 'Read/view tasks' },
      { action: PermissionAction.UPDATE, resource: PermissionResource.TASK, description: 'Update tasks' },
      { action: PermissionAction.DELETE, resource: PermissionResource.TASK, description: 'Delete tasks' },

      // User permissions
      { action: PermissionAction.CREATE, resource: PermissionResource.USER, description: 'Create users' },
      { action: PermissionAction.READ, resource: PermissionResource.USER, description: 'Read/view users' },
      { action: PermissionAction.UPDATE, resource: PermissionResource.USER, description: 'Update users' },
      { action: PermissionAction.DELETE, resource: PermissionResource.USER, description: 'Delete users' },

      // Organization permissions
      { action: PermissionAction.READ, resource: PermissionResource.ORGANIZATION, description: 'Read/view organization' },
      { action: PermissionAction.UPDATE, resource: PermissionResource.ORGANIZATION, description: 'Update organization' },

      // Audit log permissions
      { action: PermissionAction.READ, resource: PermissionResource.AUDIT_LOG, description: 'Read audit logs' },
    ];

    const permissions: Permission[] = [];

    for (const permData of permissionsData) {
      const existingPerm = await this.permissionRepository.findOne({
        where: {
          action: permData.action,
          resource: permData.resource
        }
      });

      if (existingPerm) {
        permissions.push(existingPerm);
        continue;
      }

      const permission = this.permissionRepository.create(permData);
      const savedPerm = await this.permissionRepository.save(permission);
      permissions.push(savedPerm);
      console.log(`🔐 Created permission: ${savedPerm.getPermissionString()}`);
    }

    return permissions;
  }

  private async createRoles(permissions: Permission[]): Promise<Role[]> {
    const rolesData = [
      {
        name: RoleType.OWNER,
        description: 'Full system access with all permissions',
        permissions: permissions, // All permissions
      },
      {
        name: RoleType.ADMIN,
        description: 'Administrative access with most permissions',
        permissions: permissions.filter(p =>
          !(p.resource === PermissionResource.AUDIT_LOG) &&
          !(p.action === PermissionAction.DELETE && p.resource === PermissionResource.USER) &&
          !(p.action === PermissionAction.DELETE && p.resource === PermissionResource.TASK)
        ),
      },
      {
        name: RoleType.VIEWER,
        description: 'Read-only access to tasks and basic information',
        permissions: permissions.filter(p =>
          p.action === PermissionAction.READ &&
          [PermissionResource.TASK, PermissionResource.ORGANIZATION].includes(p.resource)
        ),
      },
    ];

    const roles: Role[] = [];

    for (const roleData of rolesData) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: roleData.name },
        relations: ['permissions']
      });

      if (existingRole) {
        roles.push(existingRole);
        continue;
      }

      const role = this.roleRepository.create({
        name: roleData.name,
        description: roleData.description,
        permissions: roleData.permissions,
      });

      const savedRole = await this.roleRepository.save(role);
      roles.push(savedRole);
      console.log(`👤 Created role: ${savedRole.name} (${savedRole.permissions.length} permissions)`);
    }

    return roles;
  }

  private async createUsers(organization: Organization, roles: Role[]): Promise<void> {
    // Get all organizations for hierarchy distribution
    const allOrganizations = await this.organizationRepository.find();

    // Find specific organizations by name
    const engineeringOrg = allOrganizations.find(org => org.name === 'Engineering Department');
    const marketingOrg = allOrganizations.find(org => org.name === 'Marketing Department');
    const hrOrg = allOrganizations.find(org => org.name === 'HR Department');

    const usersData = [
      // Parent organization users (company-wide roles)
      {
        email: 'owner@company.com',
        firstName: 'John',
        lastName: 'Owner',
        password: 'password123',
        roleName: RoleType.OWNER,
        organization: organization, // Parent org
      },
      {
        email: 'admin@company.com',
        firstName: 'Jane',
        lastName: 'Admin',
        password: 'password123',
        roleName: RoleType.ADMIN,
        organization: organization, // Parent org
      },
      // Engineering department users
      {
        email: 'sarah.dev@company.com',
        firstName: 'Sarah',
        lastName: 'Developer',
        password: 'password123',
        roleName: RoleType.ADMIN,
        organization: engineeringOrg || organization,
      },
      {
        email: 'mike.eng@company.com',
        firstName: 'Mike',
        lastName: 'Engineer',
        password: 'password123',
        roleName: RoleType.VIEWER,
        organization: engineeringOrg || organization,
      },
      // Marketing department users
      {
        email: 'lisa.marketing@company.com',
        firstName: 'Lisa',
        lastName: 'Marketing',
        password: 'password123',
        roleName: RoleType.ADMIN,
        organization: marketingOrg || organization,
      },
      {
        email: 'tom.sales@company.com',
        firstName: 'Tom',
        lastName: 'Sales',
        password: 'password123',
        roleName: RoleType.VIEWER,
        organization: marketingOrg || organization,
      },
      // HR department users
      {
        email: 'anna.hr@company.com',
        firstName: 'Anna',
        lastName: 'HR',
        password: 'password123',
        roleName: RoleType.ADMIN,
        organization: hrOrg || organization,
      },
      {
        email: 'viewer@company.com',
        firstName: 'Bob',
        lastName: 'Viewer',
        password: 'password123',
        roleName: RoleType.VIEWER,
        organization: hrOrg || organization,
      },
    ];

    for (const userData of usersData) {
      const existingUser = await this.userRepository.findOne({
        where: { email: userData.email }
      });

      if (existingUser) {
        console.log(`👤 User already exists: ${existingUser.email}`);
        continue;
      }

      const role = roles.find(r => r.name === userData.roleName);
      if (!role) {
        console.error(`❌ Role not found: ${userData.roleName}`);
        continue;
      }

      const user = this.userRepository.create({
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        password: userData.password,
        organization: userData.organization,
        organizationId: userData.organization.id,
        roles: [role],
      });

      await user.hashPassword();
      const savedUser = await this.userRepository.save(user);
      console.log(`👤 Created user: ${savedUser.email} (${savedUser.roles[0].name}) - ${userData.organization.name}`);
    }

    console.log('✅ Users distributed across organization hierarchy:');
    console.log('📊 TechCorp Inc. (Parent): owner@company.com, admin@company.com');
    console.log('📊 Engineering Department: sarah.dev@company.com, mike.eng@company.com');
    console.log('📊 Marketing Department: lisa.marketing@company.com, tom.sales@company.com');
    console.log('📊 HR Department: anna.hr@company.com, viewer@company.com');
  }
}
