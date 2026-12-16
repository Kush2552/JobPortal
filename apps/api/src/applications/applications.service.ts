import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { ApplicationStatus, JobStatus } from '../generated/prisma/enums';

@Injectable()
export class ApplicationsService {
  private readonly aiUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

  constructor(private prisma: PrismaService) {}

  // Candidate: Apply to an OPEN job (with duplicate prevention + AI match scoring)
  async apply(userId: string, dto: CreateApplicationDto) {
    const candidate = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: { resumes: true },
    });
    if (!candidate) throw new NotFoundException('Candidate profile not found');

    const job = await this.prisma.job.findUnique({ where: { id: dto.jobId } });
    if (!job || job.status !== JobStatus.OPEN) {
      throw new BadRequestException('This job is no longer accepting applications');
    }

    // Prevent duplicate applications
    const existing = await this.prisma.application.findUnique({
      where: {
        jobId_candidateId: { jobId: dto.jobId, candidateId: candidate.id },
      },
    });
    if (existing) {
      throw new ConflictException('You have already applied to this job');
    }

    // Use provided resumeId or fall back to candidate's default resume
    const selectedResume = dto.resumeId
      ? candidate.resumes.find((r) => r.id === dto.resumeId)
      : candidate.resumes.find((r) => r.isDefault) || candidate.resumes[0];

    if (dto.resumeId && !selectedResume) {
      throw new BadRequestException('Invalid resume selected');
    }

    // Calculate AI Match Score via FastAPI (fails gracefully if AI service is offline)
    let aiScore: number | null = null;
    try {
      const aiRes = await fetch(`${this.aiUrl}/match-score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_text: selectedResume?.parsedText || candidate.summary || '',
          candidate_skills: candidate.skills || [],
          job_title: job.title,
          job_description: `${job.description} ${job.requirements || ''}`,
          job_skills: job.skills || [],
        }),
      });
      if (aiRes.ok) {
        const aiData = await aiRes.json();
        aiScore = typeof aiData.score === 'number' ? aiData.score : null;
      }
    } catch {
      // Graceful fallback if AI service is unreachable
    }

    return this.prisma.application.create({
      data: {
        jobId: dto.jobId,
        candidateId: candidate.id,
        resumeId: selectedResume?.id,
        coverLetter: dto.coverLetter,
        status: ApplicationStatus.APPLIED,
        aiScore,
      },
      include: {
        job: { select: { title: true, company: { select: { name: true } } } },
      },
    });
  }

  // Candidate: View own application history
  async getMyApplications(userId: string) {
    const candidate = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    if (!candidate) throw new NotFoundException('Candidate profile not found');

    return this.prisma.application.findMany({
      where: { candidateId: candidate.id },
      include: {
        job: {
          include: { company: { select: { name: true, location: true } } },
        },
        resume: { select: { id: true, fileName: true } },
        interviews: { orderBy: { scheduledAt: 'asc' } },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }

  // Candidate: Withdraw application (and cancel any scheduled interviews)
  async withdrawApplication(userId: string, applicationId: string) {
    const candidate = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    if (!candidate) throw new NotFoundException('Candidate profile not found');

    const app = await this.prisma.application.findUnique({ where: { id: applicationId } });
    if (!app) throw new NotFoundException('Application not found');
    if (app.candidateId !== candidate.id) {
      throw new ForbiddenException('You cannot withdraw this application');
    }

    const [updatedApp] = await this.prisma.$transaction([
      this.prisma.application.update({
        where: { id: applicationId },
        data: { status: ApplicationStatus.WITHDRAWN },
      }),
      this.prisma.interview.updateMany({
        where: { applicationId, status: 'SCHEDULED' },
        data: { status: 'CANCELLED' },
      }),
    ]);

    return updatedApp;
  }

  // Recruiter: View applicants for a specific job (sorted by highest AI match score first)
  async getJobApplicants(userId: string, jobId: string) {
    const recruiter = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!recruiter) throw new NotFoundException('Recruiter profile not found');

    const job = await this.prisma.job.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException('Job not found');
    if (job.companyId !== recruiter.companyId) {
      throw new ForbiddenException('You do not have access to applicants for this job');
    }

    return this.prisma.application.findMany({
      where: { jobId },
      include: {
        candidate: {
          include: {
            user: { select: { email: true } },
            educations: { orderBy: { startDate: 'desc' } },
          },
        },
        resume: { select: { id: true, fileName: true } },
        interviews: { orderBy: { scheduledAt: 'asc' } },
      },
      orderBy: [{ aiScore: 'desc' }, { appliedAt: 'desc' }],
    });
  }

  // Recruiter: Update application status
  async updateStatus(userId: string, applicationId: string, status: ApplicationStatus) {
    const recruiter = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!recruiter) throw new NotFoundException('Recruiter profile not found');

    const app = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });
    if (!app) throw new NotFoundException('Application not found');
    if (app.job.companyId !== recruiter.companyId) {
      throw new ForbiddenException('You do not own this job listing');
    }

    return this.prisma.application.update({
      where: { id: applicationId },
      data: { status },
    });
  }
}
