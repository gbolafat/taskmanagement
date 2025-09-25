import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsDateString, Matches, MaxLength } from 'class-validator';
import { CreateTaskDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MaxLength(100, { message: 'Title cannot exceed 100 characters' })
  @Matches(/^[^<>\"'&]*$/, { message: 'Title contains invalid characters' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(500, { message: 'Description cannot exceed 500 characters' })
  @Matches(/^[^<>\"'&]*$/, { message: 'Description contains invalid characters' })
  description?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Due date must be a valid ISO date string' })
  dueDate?: string; // ISO string format
}
