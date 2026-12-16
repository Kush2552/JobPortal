import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../generated/prisma/enums';

@Controller()
@UseGuards(JwtAuthGuard)
export class ApplicationsController {
  constructor(private applicationsService: ApplicationsService) {}

  @Post('applications')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  apply(@CurrentUser('id') userId: string, @Body() dto: CreateApplicationDto) {
    return this.applicationsService.apply(userId, dto);
  }

  @Get('applications/me')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  getMyApplications(@CurrentUser('id') userId: string) {
    return this.applicationsService.getMyApplications(userId);
  }

  @Patch('applications/:id/withdraw')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  withdraw(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.applicationsService.withdrawApplication(userId, id);
  }

  @Get('jobs/:jobId/applications')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  getJobApplicants(@CurrentUser('id') userId: string, @Param('jobId') jobId: string) {
    return this.applicationsService.getJobApplicants(userId, jobId);
  }

  @Patch('applications/:id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  updateStatus(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateApplicationStatusDto,
  ) {
    return this.applicationsService.updateStatus(userId, id, dto.status);
  }
}
