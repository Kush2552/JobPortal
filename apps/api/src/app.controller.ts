import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service.js';

@Controller('health')
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async checkHealth() {
    const usersCount = await this.prisma.user.count();
    return {
      status: 'connected',
      database: 'PostgreSQL',
      usersCount,
    };
  }
}

