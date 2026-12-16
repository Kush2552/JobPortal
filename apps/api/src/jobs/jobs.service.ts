import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { QueryJobsDto } from './dto/query-jobs.dto';
import { JobStatus, Prisma } from '../generated/prisma/client';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}

  private async getRecruiterOrThrow(userId: string) {
    const recruiter = await this.prisma.recruiterProfile.findUnique({
      where: { userId },
    });
    if (!recruiter) throw new NotFoundException('Recruiter profile not found');
    if (!recruiter.companyId) {
      throw new BadRequestException('Please set up your company profile before posting jobs');
    }
    return recruiter;
  }

  // Public: Search & filter OPEN jobs only
  async findAllPublic(query: QueryJobsDto) {
    const where: Prisma.JobWhereInput = {
      status: JobStatus.OPEN,
    };

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { company: { name: { contains: query.search, mode: 'insensitive' } } },
      ];
    }

    if (query.location) {
      where.location = { contains: query.location, mode: 'insensitive' };
    }

    if (query.jobType) {
      where.jobType = query.jobType;
    }

    if (query.skill) {
      where.skills = { has: query.skill };
    }

    return this.prisma.job.findMany({
      where,
      include: {
        company: { select: { id: true, name: true, location: true, isVerified: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Public: Job details (OPEN jobs)
  async findOnePublic(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: {
        company: true,
        recruiter: { select: { fullName: true, title: true } },
        _count: { select: { applications: true } },
      },
    });
    if (!job || job.status === JobStatus.ARCHIVED) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  // Recruiter: List own company's jobs
  async findMyJobs(userId: string) {
    const recruiter = await this.getRecruiterOrThrow(userId);
    return this.prisma.job.findMany({
      where: { companyId: recruiter.companyId!, status: { not: JobStatus.ARCHIVED } },
      include: {
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Recruiter: Create job
  async createJob(userId: string, dto: CreateJobDto) {
    const recruiter = await this.getRecruiterOrThrow(userId);
    return this.prisma.job.create({
      data: {
        recruiterId: recruiter.id,
        companyId: recruiter.companyId!,
        title: dto.title,
        description: dto.description,
        requirements: dto.requirements,
        location: dto.location,
        salaryMin: dto.salaryMin,
        salaryMax: dto.salaryMax,
        jobType: dto.jobType,
        skills: dto.skills ? dto.skills.map((s) => s.trim()).filter(Boolean) : [],
      },
    });
  }

  // Recruiter: Edit job (with ownership check)
  async updateJob(userId: string, jobId: string, dto: UpdateJobDto) {
    const recruiter = await this.getRecruiterOrThrow(userId);
    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');
    if (job.companyId !== recruiter.companyId) {
      throw new ForbiddenException('You do not own this job listing');
    }

    return this.prisma.job.update({
      where: { id: jobId },
      data: {
        ...dto,
        ...(dto.skills ? { skills: dto.skills.map((s) => s.trim()).filter(Boolean) } : {}),
      },
    });
  }

  // Recruiter: Close job
  async closeJob(userId: string, jobId: string) {
    return this.updateJob(userId, jobId, { status: JobStatus.CLOSED });
  }

  // Recruiter: Archive/remove job
  async removeJob(userId: string, jobId: string) {
    return this.updateJob(userId, jobId, { status: JobStatus.ARCHIVED });
  }
}
