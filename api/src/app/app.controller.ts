import { Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseSeedingService } from '../services/database-seeding.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly seedingService: DatabaseSeedingService,
  ) {}

  @Get()
  getData() {
    return this.appService.getData();
  }

  @Post('seed')
  async seedDatabase() {
    await this.seedingService.seedDatabase();
    return { message: 'Database seeded successfully' };
  }
}
