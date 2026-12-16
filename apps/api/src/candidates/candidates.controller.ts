import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CandidatesService } from './candidates.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateEducationDto, UpdateEducationDto } from './dto/education.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../generated/prisma/enums';

@Controller('candidates')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.CANDIDATE)
export class CandidatesController {
  constructor(private candidatesService: CandidatesService) {}

  @Get('me')
  getMe(@CurrentUser('id') userId: string) {
    return this.candidatesService.getMyProfile(userId);
  }

  @Patch('me')
  updateMe(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.candidatesService.updateMyProfile(userId, dto);
  }

  @Get('me/education')
  listEducation(@CurrentUser('id') userId: string) {
    return this.candidatesService.listEducation(userId);
  }

  @Post('me/education')
  addEducation(@CurrentUser('id') userId: string, @Body() dto: CreateEducationDto) {
    return this.candidatesService.addEducation(userId, dto);
  }

  @Patch('me/education/:id')
  updateEducation(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateEducationDto,
  ) {
    return this.candidatesService.updateEducation(userId, id, dto);
  }

  @Delete('me/education/:id')
  deleteEducation(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.candidatesService.deleteEducation(userId, id);
  }
}
