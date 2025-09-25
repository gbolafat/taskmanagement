import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in-progress',
  DONE = 'done',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum TaskCategory {
  WORK = 'work',
  PERSONAL = 'personal',
  SHOPPING = 'shopping',
  HEALTH = 'health',
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TODO,
  })
  status: TaskStatus;

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority: TaskPriority;

  @Column({
    type: 'enum',
    enum: TaskCategory,
    default: TaskCategory.WORK,
  })
  category: TaskCategory;

  @Column({ nullable: true })
  dueDate: Date;

  @ManyToOne(() => User, user => user.id, { nullable: false })
  createdBy: User;

  @Column()
  createdById: string;

  @Column()
  organizationId: string;

  @ManyToOne(() => User, user => user.id, { nullable: true })
  assignedTo: User;

  @Column({ nullable: true })
  assignedToId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Helper methods
  isOverdue(): boolean {
    if (!this.dueDate) return false;
    return new Date() > this.dueDate && this.status !== TaskStatus.DONE;
  }

  canBeEditedBy(user: User): boolean {
    // User can edit if they are the creator or have admin/owner role in same organization
    return this.createdById === user.id ||
           (user.organizationId === this.createdBy.organizationId &&
            (user.hasRole('admin') || user.hasRole('owner')));
  }

  canBeDeletedBy(user: User): boolean {
    // Only owner can delete tasks, or the creator of the task
    return this.createdById === user.id || user.hasRole('owner');
  }
}
