import { IsEnum, IsOptional, IsString, IsUUID, MaxLength, MinLength, Matches, IsDateString } from 'class-validator';
import { TaskPriority, TaskStatus, TaskCategory } from '../entities/task.entity';

export class CreateTaskDto {
  @IsString({ message: 'Title must be a string' })
  @MinLength(1, { message: 'Title cannot be empty' })
  @MaxLength(100, { message: 'Title cannot exceed 100 characters' })
  @Matches(/^[^<>\"'&]*$/, { message: 'Title contains invalid characters' })
  title: string;

  @IsString({ message: 'Description must be a string' })
  @MaxLength(500, { message: 'Description cannot exceed 500 characters' })
  @Matches(/^[^<>\"'&]*$/, { message: 'Description contains invalid characters' })
  description: string;

  @IsEnum(TaskStatus, { message: 'Invalid task status' })
  status: TaskStatus;

  @IsEnum(TaskPriority, { message: 'Invalid task priority' })
  priority: TaskPriority;

  @IsEnum(TaskCategory, { message: 'Invalid task category' })
  category: TaskCategory;

  @IsOptional()
  @IsDateString({}, { message: 'Due date must be a valid ISO date string' })
  dueDate?: string; // ISO string format
}
