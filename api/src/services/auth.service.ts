import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { JwtPayload } from '../auth/jwt.strategy';
import { AuditLogService } from './audit-log.service';
import { AuditAction, AuditResource } from '../entities/audit-log.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private auditLogService: AuditLogService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userRepository.findOne({
      where: { email, isActive: true },
      relations: ['organization', 'roles', 'roles.permissions'],
    });

    if (user && (await user.validatePassword(password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: User) {
    const payload: JwtPayload = {
      email: user.email,
      sub: user.id,
    };

    const result = {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        organization: {
          id: user.organization.id,
          name: user.organization.name,
        },
        roles: user.roles.map(role => ({
          id: role.id,
          name: role.name,
          description: role.description,
        })),
      },
    };

    // Audit log the login
    await this.auditLogService.logAction(
      AuditAction.LOGIN,
      AuditResource.AUTH,
      null,
      user,
      null,
      null,
      `User logged in`,
    );

    return result;
  }

  async getProfile(userId: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { id: userId, isActive: true },
      relations: ['organization', 'roles', 'roles.permissions'],
    });
  }
}
