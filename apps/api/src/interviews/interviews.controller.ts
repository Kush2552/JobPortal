import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../generated/prisma/enums';

@Controller()
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  constructor(private interviewsService: InterviewsService) {}

  @Post('applications/:applicationId/interviews')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  schedule(
    @CurrentUser('id') userId: string,
    @Param('applicationId') applicationId: string,
    @Body() dto: CreateInterviewDto,
  ) {
    return this.interviewsService.scheduleInterview(userId, applicationId, dto);
  }

  @Get('interviews/recruiter/me')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  getRecruiterInterviews(@CurrentUser('id') userId: string) {
    return this.interviewsService.getRecruiterInterviews(userId);
  }

  @Get('interviews/candidate/me')
  @UseGuards(RolesGuard)
  @Roles(Role.CANDIDATE)
  getCandidateInterviews(@CurrentUser('id') userId: string) {
    return this.interviewsService.getCandidateInterviews(userId);
  }

  @Patch('interviews/:id')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  update(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateInterviewDto,
  ) {
    return this.interviewsService.updateInterview(userId, id, dto);
  }

  @Delete('interviews/:id')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  cancel(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.interviewsService.cancelInterview(userId, id);
  }
}
