import { Controller, Request, Post, UseGuards, Get, Body } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LocalAuthGuard } from '../guards/local-auth.guard';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { PermissionsGuard } from '../guards/permissions.guard';
import { Roles } from '../decorators/roles.decorator';
import { RequirePermissions, RequireAuditRead } from '../decorators/permissions.decorator';
import { User } from '../entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Request() req, @Body() body: { email: string; password: string }) {
    return this.authService.login(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;
  }

  // Example: Only authenticated users can access
  @UseGuards(JwtAuthGuard)
  @Get('dashboard')
  getDashboard(@Request() req) {
    return {
      message: 'Welcome to your dashboard!',
      user: req.user,
      accessLevel: 'authenticated'
    };
  }

  // Example: Only owners and admins can access admin area
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner', 'admin')
  @Get('admin')
  getAdminArea(@Request() req) {
    return {
      message: 'Welcome to the admin area!',
      user: req.user,
      accessLevel: 'admin'
    };
  }

  // Example: Only owners can access super admin area
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('owner')
  @Get('super-admin')
  getSuperAdminArea(@Request() req) {
    return {
      message: 'Welcome to the super admin area!',
      user: req.user,
      accessLevel: 'super-admin'
    };
  }

  // Example: Users with audit log read permission can access
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireAuditRead()
  @Get('audit-logs')
  getAuditLogs(@Request() req) {
    return {
      message: 'Audit logs (only for users with audit_log:read permission)',
      user: req.user,
      logs: [
        { id: 1, action: 'LOGIN', timestamp: new Date(), userId: req.user.id },
        { id: 2, action: 'TASK_CREATED', timestamp: new Date(), userId: req.user.id }
      ]
    };
  }

  @Post('logout')
  async logout(@Request() req) {
    // In a stateless JWT system, logout is handled client-side
    // by removing the token from storage
    return { message: 'Logged out successfully' };
  }

  // Test route - no guards
  @Get('test')
  getTest() {
    return { message: 'Test route works!', timestamp: new Date() };
  }
}
