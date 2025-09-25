import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, JoinTable, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Organization } from './organization.entity';
import { Role } from './role.entity';
import * as bcrypt from 'bcryptjs';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  password: string;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Organization, organization => organization.users, { nullable: false })
  organization: Organization;

  @Column()
  organizationId: string;

  @ManyToMany(() => Role, role => role.users)
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'userId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'roleId', referencedColumnName: 'id' },
  })
  roles: Role[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper methods
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }

  async hashPassword(): Promise<void> {
    if (!this.password.startsWith('$2a$') && !this.password.startsWith('$2b$')) {
      this.password = await bcrypt.hash(this.password, 12);
    }
  }

  // Get user's role names
  getRoleNames(): string[] {
    return this.roles?.map(role => role.name) || [];
  }

  // Check if user has specific role
  hasRole(roleName: string): boolean {
    return this.getRoleNames().includes(roleName);
  }

  // Check if user has permission
  hasPermission(action: string, resource: string): boolean {
    if (!this.roles) return false;

    for (const role of this.roles) {
      if (role.permissions) {
        const hasPermission = role.permissions.some(
          permission => permission.action === action && permission.resource === resource
        );
        if (hasPermission) return true;
      }
    }
    return false;
  }
}
