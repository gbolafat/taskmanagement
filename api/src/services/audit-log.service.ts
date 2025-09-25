import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction, AuditResource } from '../entities/audit-log.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async logAction(
    action: AuditAction,
    resource: AuditResource,
    resourceId: string | null,
    user: User,
    oldData?: any,
    newData?: any,
    description?: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    const auditLog = this.auditLogRepository.create({
      action,
      resource,
      resourceId,
      user,
      userId: user.id,
      oldData,
      newData,
      description,
      ipAddress,
      userAgent,
    });

    await this.auditLogRepository.save(auditLog);
  }

  async findAll(limit: number = 100, offset: number = 0): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
  }

  async findByUser(userId: string, limit: number = 50): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { userId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async findByResource(resource: AuditResource, limit: number = 50): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { resource },
      relations: ['user'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async getAuditStats(): Promise<any> {
    const totalLogs = await this.auditLogRepository.count();

    const actionStats = await this.auditLogRepository
      .createQueryBuilder('audit_log')
      .select('audit_log.action', 'action')
      .addSelect('COUNT(*)', 'count')
      .groupBy('audit_log.action')
      .getRawMany();

    const resourceStats = await this.auditLogRepository
      .createQueryBuilder('audit_log')
      .select('audit_log.resource', 'resource')
      .addSelect('COUNT(*)', 'count')
      .groupBy('audit_log.resource')
      .getRawMany();

    return {
      totalLogs,
      actionStats,
      resourceStats,
    };
  }
}
