import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import {
  UpdateJobStatusAdminDto,
  UpdateUserStatusDto,
  VerifyCompanyDto,
} from './dto/admin.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../generated/prisma/enums';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Get('users')
  listUsers() {
    return this.adminService.listUsers();
  }

  @Patch('users/:id/status')
  updateUserStatus(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return this.adminService.updateUserStatus(adminId, id, dto.isActive);
  }

  @Get('companies')
  listCompanies() {
    return this.adminService.listCompanies();
  }

  @Patch('companies/:id/verify')
  verifyCompany(@Param('id') id: string, @Body() dto: VerifyCompanyDto) {
    return this.adminService.verifyCompany(id, dto.isVerified);
  }

  @Get('jobs')
  listJobs() {
    return this.adminService.listAllJobs();
  }

  @Patch('jobs/:id/status')
  updateJobStatus(@Param('id') id: string, @Body() dto: UpdateJobStatusAdminDto) {
    return this.adminService.updateJobStatus(id, dto.status);
  }
}
