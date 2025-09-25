import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { AuditLogService } from './audit-log.service';
import { AuditAction, AuditResource } from '../entities/audit-log.entity';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private auditLogService: AuditLogService,
  ) {}

  async create(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      createdById: user.id,
      organizationId: user.organizationId,
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : undefined,
    });

    const savedTask = await this.taskRepository.save(task);

    // Audit log the task creation
    await this.auditLogService.logAction(
      AuditAction.CREATE,
      AuditResource.TASK,
      savedTask.id,
      user,
      null,
      savedTask,
      `Created task "${savedTask.title}"`,
    );

    return savedTask;
  }

  async findAll(user: User): Promise<Task[]> {
    // Get user's role to determine access level
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const hasAdminAccess = userRoleNames.includes('owner') || userRoleNames.includes('admin');

    let organizationIds: string[] = [];

    if (hasAdminAccess) {
      // Admin/Owner users can see tasks from their organization and all child organizations
      organizationIds = await this.getOrganizationHierarchy(user.organizationId);
    } else {
      // Regular users can only see tasks from their own organization
      organizationIds = [user.organizationId];
    }

    return this.taskRepository.find({
      where: organizationIds.map(orgId => ({ organizationId: orgId })),
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get all organization IDs in the hierarchy (current org + all child orgs)
   */
  private async getOrganizationHierarchy(organizationId: string): Promise<string[]> {
    const hierarchyIds = [organizationId];

    // Find all child organizations recursively
    const findChildren = async (parentId: string) => {
      const children = await this.organizationRepository.find({
        where: { parentId },
        select: ['id'],
      });

      for (const child of children) {
        hierarchyIds.push(child.id);
        await findChildren(child.id); // Recursively find deeper children
      }
    };

    await findChildren(organizationId);
    return hierarchyIds;
  }

  async findOne(id: string, user: User): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['createdBy'],
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check if user has access to this task (same organization)
    if (task.organizationId !== user.organizationId) {
      throw new ForbiddenException('Access denied to this task');
    }

    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto, user: User): Promise<Task> {
    const task = await this.findOne(id, user);
    const oldTaskData = { ...task };

    // Check if user can edit this task
    // Owners and admins can edit any task, others can only edit their own tasks
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const canEditAnyTask = userRoleNames.includes('owner') || userRoleNames.includes('admin');

    if (!canEditAnyTask && task.createdById !== user.id) {
      throw new ForbiddenException('You can only edit your own tasks');
    }

    // Update the task
    const updateData: any = { ...updateTaskDto };
    if (updateTaskDto.dueDate !== undefined) {
      updateData.dueDate = updateTaskDto.dueDate ? new Date(updateTaskDto.dueDate) : undefined;
    }
    updateData.updatedAt = new Date();

    Object.assign(task, updateData);

    const savedTask = await this.taskRepository.save(task);

    // Audit log the task update
    await this.auditLogService.logAction(
      AuditAction.UPDATE,
      AuditResource.TASK,
      savedTask.id,
      user,
      oldTaskData,
      savedTask,
      `Updated task "${savedTask.title}"`,
    );

    return savedTask;
  }

  async remove(id: string, user: User): Promise<void> {
    const task = await this.findOne(id, user);
    const taskData = { ...task };

    // Check if user can delete this task
    // Only owners can delete any task, admins can delete any task, others can only delete their own
    const userRoleNames = user.roles.map(role => role.name.toLowerCase());
    const canDeleteAnyTask = userRoleNames.includes('owner') || userRoleNames.includes('admin');

    if (!canDeleteAnyTask && task.createdById !== user.id) {
      throw new ForbiddenException('You can only delete your own tasks');
    }

    await this.taskRepository.remove(task);

    // Audit log the task deletion
    await this.auditLogService.logAction(
      AuditAction.DELETE,
      AuditResource.TASK,
      id,
      user,
      taskData,
      null,
      `Deleted task "${task.title}"`,
    );
  }
}
