import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditLogService } from '../services/audit-log.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  @Get()
  @Roles('owner', 'admin')
  async findAll(
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const limitNum = limit ? parseInt(limit, 10) : 100;
    const offsetNum = offset ? parseInt(offset, 10) : 0;

    const logs = await this.auditLogService.findAll(limitNum, offsetNum);
    const stats = await this.auditLogService.getAuditStats();

    return {
      logs,
      stats,
      pagination: {
        limit: limitNum,
        offset: offsetNum,
        hasMore: logs.length === limitNum,
      },
    };
  }

  @Get('stats')
  @Roles('owner', 'admin')
  async getStats() {
    return this.auditLogService.getAuditStats();
  }
}
