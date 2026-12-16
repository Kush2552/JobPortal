import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { ApplicationStatus, InterviewStatus } from '../generated/prisma/enums';

@Injectable()
export class InterviewsService {
  constructor(private prisma: PrismaService) {}

  private async verifyRecruiterOwnsApplication(userId: string, applicationId: string) {
    const recruiter = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!recruiter) throw new NotFoundException('Recruiter profile not found');

    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true },
    });
    if (!application) throw new NotFoundException('Application not found');

    if (application.job.companyId !== recruiter.companyId) {
      throw new ForbiddenException('You do not have permission for this application');
    }

    return { recruiter, application };
  }

  // Recruiter: Schedule an interview & automatically move application to INTERVIEW_SCHEDULED
  async scheduleInterview(userId: string, applicationId: string, dto: CreateInterviewDto) {
    const { application } = await this.verifyRecruiterOwnsApplication(userId, applicationId);

    if (
      application.status === ApplicationStatus.WITHDRAWN ||
      application.status === ApplicationStatus.REJECTED
    ) {
      throw new BadRequestException(
        'Cannot schedule an interview for a withdrawn or rejected application',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const interview = await tx.interview.create({
        data: {
          applicationId,
          scheduledAt: new Date(dto.scheduledAt),
          durationMins: dto.durationMins ?? 30,
          meetingLink: dto.meetingLink,
          notes: dto.notes,
          status: InterviewStatus.SCHEDULED,
        },
      });

      await tx.application.update({
        where: { id: applicationId },
        data: { status: ApplicationStatus.INTERVIEW_SCHEDULED },
      });

      return interview;
    });
  }

  // Recruiter: List all company interviews
  async getRecruiterInterviews(userId: string) {
    const recruiter = await this.prisma.recruiterProfile.findUnique({ where: { userId } });
    if (!recruiter || !recruiter.companyId) return [];

    return this.prisma.interview.findMany({
      where: { application: { job: { companyId: recruiter.companyId } } },
      include: {
        application: {
          include: {
            job: { select: { id: true, title: true } },
            candidate: {
              select: {
                fullName: true,
                headline: true,
                user: { select: { email: true } },
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  // Candidate: List all own interviews
  async getCandidateInterviews(userId: string) {
    const candidate = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    if (!candidate) return [];

    return this.prisma.interview.findMany({
      where: { application: { candidateId: candidate.id } },
      include: {
        application: {
          include: {
            job: {
              select: {
                id: true,
                title: true,
                location: true,
                company: { select: { name: true } },
              },
            },
          },
        },
      },
      orderBy: { scheduledAt: 'asc' },
    });
  }

  // Recruiter: Update interview time/link/notes/status
  async updateInterview(userId: string, interviewId: string, dto: UpdateInterviewDto) {
    const interview = await this.prisma.interview.findUnique({
      where: { id: interviewId },
    });
    if (!interview) throw new NotFoundException('Interview not found');

    await this.verifyRecruiterOwnsApplication(userId, interview.applicationId);

    return this.prisma.interview.update({
      where: { id: interviewId },
      data: {
        ...(dto.scheduledAt ? { scheduledAt: new Date(dto.scheduledAt) } : {}),
        ...(dto.durationMins !== undefined ? { durationMins: dto.durationMins } : {}),
        ...(dto.meetingLink ? { meetingLink: dto.meetingLink } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        ...(dto.status ? { status: dto.status } : {}),
      },
    });
  }

  // Recruiter: Cancel interview
  async cancelInterview(userId: string, interviewId: string) {
    return this.updateInterview(userId, interviewId, { status: InterviewStatus.CANCELLED });
  }
}
