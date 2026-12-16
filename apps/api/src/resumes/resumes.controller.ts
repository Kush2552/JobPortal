import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { createReadStream } from 'fs';
import { ResumesService } from './resumes.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../generated/prisma/enums';

@Controller('resumes')
@UseGuards(JwtAuthGuard)
export class ResumesController {
  constructor(private resumesService: ResumesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
    }),
  )
  uploadResume(
    @CurrentUser('id') userId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.resumesService.uploadResume(userId, file);
  }

  @Get('me')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  listMyResumes(@CurrentUser('id') userId: string) {
    return this.resumesService.listMyResumes(userId);
  }

  @Patch(':id/default')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  setDefault(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.resumesService.setDefaultResume(userId, id);
  }

  @Get(':id/download')
  async downloadResume(@Param('id') id: string, @Res() res: Response) {
    const { resume, fullPath } = await this.resumesService.getResumeFile(id);
    res.setHeader('Content-Type', resume.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${resume.fileName}"`);
    createReadStream(fullPath).pipe(res);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  deleteResume(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.resumesService.deleteResume(userId, id);
  }
}
