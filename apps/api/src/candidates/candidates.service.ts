import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateEducationDto, UpdateEducationDto } from './dto/education.dto';

@Injectable()
export class CandidatesService {
  constructor(private prisma: PrismaService) {}

  private async getCandidateProfileOrThrow(userId: string) {
    const profile = await this.prisma.candidateProfile.findUnique({
      where: { userId },
      include: {
        educations: { orderBy: { startDate: 'desc' } },
        resumes: { orderBy: { uploadedAt: 'desc' } },
      },
    });
    if (!profile) throw new NotFoundException('Candidate profile not found');
    return profile;
  }

  async getMyProfile(userId: string) {
    return this.getCandidateProfileOrThrow(userId);
  }

  async updateMyProfile(userId: string, dto: UpdateProfileDto) {
    const profile = await this.getCandidateProfileOrThrow(userId);
    return this.prisma.candidateProfile.update({
      where: { id: profile.id },
      data: {
        ...dto,
        ...(dto.skills ? { skills: dto.skills.map((s) => s.trim()).filter(Boolean) } : {}),
      },
      include: {
        educations: { orderBy: { startDate: 'desc' } },
        resumes: { orderBy: { uploadedAt: 'desc' } },
      },
    });
  }

  async listEducation(userId: string) {
    const profile = await this.getCandidateProfileOrThrow(userId);
    return this.prisma.education.findMany({
      where: { candidateId: profile.id },
      orderBy: { startDate: 'desc' },
    });
  }

  async addEducation(userId: string, dto: CreateEducationDto) {
    const profile = await this.getCandidateProfileOrThrow(userId);
    return this.prisma.education.create({
      data: {
        candidateId: profile.id,
        institution: dto.institution,
        degree: dto.degree,
        field: dto.field,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        grade: dto.grade,
      },
    });
  }

  async updateEducation(userId: string, educationId: string, dto: UpdateEducationDto) {
    const profile = await this.getCandidateProfileOrThrow(userId);
    const existing = await this.prisma.education.findFirst({
      where: { id: educationId, candidateId: profile.id },
    });
    if (!existing) throw new NotFoundException('Education record not found');

    return this.prisma.education.update({
      where: { id: educationId },
      data: {
        ...dto,
        ...(dto.startDate ? { startDate: new Date(dto.startDate) } : {}),
        ...(dto.endDate !== undefined ? { endDate: dto.endDate ? new Date(dto.endDate) : null } : {}),
      },
    });
  }

  async deleteEducation(userId: string, educationId: string) {
    const profile = await this.getCandidateProfileOrThrow(userId);
    const existing = await this.prisma.education.findFirst({
      where: { id: educationId, candidateId: profile.id },
    });
    if (!existing) throw new NotFoundException('Education record not found');

    await this.prisma.education.delete({ where: { id: educationId } });
    return { message: 'Education deleted' };
  }
}
