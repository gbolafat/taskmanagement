import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ValidationPipe,
} from '@nestjs/common';
import { TaskService } from '../services/task.service';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { PermissionsGuard } from '../guards/permissions.guard';
import { RequireTaskCreate, RequireTaskRead, RequireTaskUpdate, RequireTaskDelete } from '../decorators/permissions.decorator';
import { User } from '../entities/user.entity';

@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireTaskCreate()
  create(
    @Body(ValidationPipe) createTaskDto: CreateTaskDto,
    @Request() req: { user: User }
  ) {
    return this.taskService.create(createTaskDto, req.user);
  }

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireTaskRead()
  findAll(@Request() req: { user: User }) {
    return this.taskService.findAll(req.user);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireTaskRead()
  findOne(@Param('id') id: string, @Request() req: { user: User }) {
    return this.taskService.findOne(id, req.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireTaskUpdate()
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateTaskDto: UpdateTaskDto,
    @Request() req: { user: User }
  ) {
    return this.taskService.update(id, updateTaskDto, req.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequireTaskDelete()
  remove(@Param('id') id: string, @Request() req: { user: User }) {
    return this.taskService.remove(id, req.user);
  }
}
