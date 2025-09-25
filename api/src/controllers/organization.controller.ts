import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { OrganizationService } from '../services/organization.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';

@Controller('organizations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get()
  async findAll(@Request() req: any) {
    return this.organizationService.findAll(req.user);
  }

  @Get('tree')
  async getTree(@Request() req: any) {
    return this.organizationService.getOrganizationTree(req.user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.organizationService.findOne(id, req.user);
  }

  @Post()
  @Roles('owner', 'admin')
  async create(
    @Body() createOrgDto: { name: string; description?: string; parentId?: string },
    @Request() req: any,
  ) {
    return this.organizationService.create(createOrgDto, req.user);
  }

  @Put(':id')
  @Roles('owner', 'admin')
  async update(
    @Param('id') id: string,
    @Body() updateOrgDto: { name?: string; description?: string },
    @Request() req: any,
  ) {
    return this.organizationService.update(id, updateOrgDto, req.user);
  }

  @Delete(':id')
  @Roles('owner')
  async remove(@Param('id') id: string, @Request() req: any) {
    await this.organizationService.remove(id, req.user);
    return { message: 'Organization deleted successfully' };
  }
}
