import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { RecruitersService } from './recruiters.service';
import { UpdateRecruiterDto } from './dto/update-recruiter.dto';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../generated/prisma/enums';

@Controller()
export class RecruitersController {
  constructor(private recruitersService: RecruitersService) {}

  @Get('recruiters/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.recruitersService.getMyRecruiterProfile(userId);
  }

  @Patch('recruiters/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  updateMyProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateRecruiterDto) {
    return this.recruitersService.updateMyRecruiterProfile(userId, dto);
  }

  @Post('companies')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  createCompany(@CurrentUser('id') userId: string, @Body() dto: CreateCompanyDto) {
    return this.recruitersService.createCompany(userId, dto);
  }

  @Patch('companies/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  updateCompany(
    @CurrentUser('id') userId: string,
    @Param('id') companyId: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    return this.recruitersService.updateCompany(userId, companyId, dto);
  }

  @Get('companies/:id')
  getCompany(@Param('id') companyId: string) {
    return this.recruitersService.getCompanyById(companyId);
  }
}
