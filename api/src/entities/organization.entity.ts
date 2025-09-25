import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

export enum OrganizationLevel {
  PARENT = 'parent',
  CHILD = 'child',
}

@Entity('organizations')
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: OrganizationLevel,
    default: OrganizationLevel.PARENT,
  })
  level: OrganizationLevel;

  @Column({ nullable: true })
  parentId: string;

  @OneToMany(() => Organization, organization => organization.parentId)
  children: Organization[];

  @OneToMany(() => User, user => user.organization)
  users: User[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
