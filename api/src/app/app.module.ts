import { Module, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import { Role } from '../entities/role.entity';
import { Permission } from '../entities/permission.entity';
import { Task } from '../entities/task.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { DatabaseSeedingService } from '../services/database-seeding.service';
import { AuthService } from '../services/auth.service';
import { TaskService } from '../services/task.service';
import { AuditLogService } from '../services/audit-log.service';
import { OrganizationService } from '../services/organization.service';
import { AuthController } from '../controllers/auth.controller';
import { TaskController } from '../controllers/task.controller';
import { AuditLogController } from '../controllers/audit-log.controller';
import { OrganizationController } from '../controllers/organization.controller';
import { JwtStrategy } from '../auth/jwt.strategy';
import { LocalStrategy } from '../auth/local.strategy';
import { RolesGuard } from '../guards/roles.guard';
import { PermissionsGuard } from '../guards/permissions.guard';
import { JwtRolesGuard } from '../guards/jwt-roles.guard';
import { InputSanitizationMiddleware } from '../middleware/input-sanitization.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'bayo',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'task_management',
      entities: [User, Organization, Role, Permission, Task, AuditLog],
      synchronize: process.env.NODE_ENV !== 'production', // Disable in production
      logging: process.env.NODE_ENV === 'development',
    }),
    TypeOrmModule.forFeature([User, Organization, Role, Permission, Task, AuditLog]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
      signOptions: { expiresIn: process.env.JWT_EXPIRATION || '15m' },
    }),
  ],
  controllers: [AppController, AuthController, TaskController, AuditLogController, OrganizationController],
  providers: [AppService, DatabaseSeedingService, AuthService, TaskService, AuditLogService, OrganizationService, JwtStrategy, LocalStrategy, RolesGuard, PermissionsGuard, JwtRolesGuard],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(InputSanitizationMiddleware)
      .forRoutes('*'); // Apply to all routes
  }
}
