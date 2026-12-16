import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JobStatus, Role } from '../generated/prisma/enums';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalCompanies,
      verifiedCompanies,
      totalJobs,
      openJobs,
      totalApplications,
      scheduledInterviews,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.CANDIDATE } }),
      this.prisma.user.count({ where: { role: Role.RECRUITER } }),
      this.prisma.company.count(),
      this.prisma.company.count({ where: { isVerified: true } }),
      this.prisma.job.count(),
      this.prisma.job.count({ where: { status: JobStatus.OPEN } }),
      this.prisma.application.count(),
      this.prisma.interview.count({ where: { status: 'SCHEDULED' } }),
    ]);

    return {
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalCompanies,
      verifiedCompanies,
      totalJobs,
      openJobs,
      totalApplications,
      scheduledInterviews,
    };
  }

  async listUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        candidateProfile: { select: { fullName: true } },
        recruiterProfile: {
          select: { fullName: true, company: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserStatus(adminId: string, targetUserId: string, isActive: boolean) {
    if (adminId === targetUserId) {
      throw new BadRequestException('You cannot deactivate your own admin account');
    }
    const user = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: targetUserId },
      data: { isActive },
      select: { id: true, email: true, role: true, isActive: true },
    });
  }

  async listCompanies() {
    return this.prisma.company.findMany({
      include: {
        _count: { select: { jobs: true, recruiters: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verifyCompany(companyId: string, isVerified: boolean) {
    const company = await this.prisma.company.findUnique({ where: { id: companyId } });
    if (!company) throw new NotFoundException('Company not found');

    return this.prisma.company.update({
      where: { id: companyId },
      data: { isVerified },
    });
  }

  async listAllJobs() {
    return this.prisma.job.findMany({
      include: {
        company: { select: { name: true, isVerified: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateJobStatus(jobId: string, status: JobStatus) {
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');

    return this.prisma.job.update({
      where: { id: jobId },
      data: { status },
    });
  }
}
