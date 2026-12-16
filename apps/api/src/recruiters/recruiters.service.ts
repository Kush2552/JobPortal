import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateRecruiterDto } from './dto/update-recruiter.dto';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';

@Injectable()
export class RecruitersService {
  constructor(private prisma: PrismaService) {}

  async getMyRecruiterProfile(userId: string) {
    const profile = await this.prisma.recruiterProfile.findUnique({
      where: { userId },
      include: {
        company: true,
        _count: { select: { jobs: true } },
      },
    });
    if (!profile) throw new NotFoundException('Recruiter profile not found');

    const totalApplications = profile.companyId
      ? await this.prisma.application.count({
          where: { job: { companyId: profile.companyId } },
        })
      : 0;

    return { ...profile, totalApplications };
  }

  async updateMyRecruiterProfile(userId: string, dto: UpdateRecruiterDto) {
    const profile = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Recruiter profile not found');

    return this.prisma.recruiterProfile.update({
      where: { id: profile.id },
      data: dto,
      include: { company: true },
    });
  }

  async createCompany(userId: string, dto: CreateCompanyDto) {
    const profile = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Recruiter profile not found');
    if (profile.companyId) {
      throw new BadRequestException('You are already associated with a company');
    }

    return this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({ data: dto });
      await tx.recruiterProfile.update({
        where: { id: profile.id },
        data: { companyId: company.id },
      });
      return company;
    });
  }

  async updateCompany(userId: string, companyId: string, dto: UpdateCompanyDto) {
    const profile = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Recruiter profile not found');

    // Enforce company ownership
    if (profile.companyId !== companyId) {
      throw new ForbiddenException('You do not have permission to edit this company');
    }

    return this.prisma.company.update({
      where: { id: companyId },
      data: dto,
    });
  }

  async getCompanyById(companyId: string) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: {
        jobs: {
          where: { status: 'OPEN' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!company) throw new NotFoundException('Company not found');
    return company;
  }
}
