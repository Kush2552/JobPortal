import 'multer';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ResumesService {
  private readonly storageDir = path.resolve(process.cwd(), '../../storage/resumes');
  private readonly aiUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';

  constructor(private prisma: PrismaService) {}

  private async getCandidateOrThrow(userId: string) {
    const profile = await this.prisma.candidateProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Candidate profile not found');
    return profile;
  }

  async uploadResume(userId: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Resume file is required');

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('Only PDF, DOC, and DOCX files are allowed');
    }

    const profile = await this.getCandidateOrThrow(userId);
    await fs.mkdir(this.storageDir, { recursive: true });

    const ext = path.extname(file.originalname) || '.pdf';
    const fileKey = `${randomUUID()}${ext}`;
    const fullPath = path.join(this.storageDir, fileKey);

    await fs.writeFile(fullPath, file.buffer);

    // Call FastAPI AI Service to extract text & skills (fails gracefully if AI service is offline)
    let parsedText: string | null = null;
    try {
      const aiRes = await fetch(`${this.aiUrl}/parse-resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file_path: fullPath }),
      });
      if (aiRes.ok) {
        const aiData = await aiRes.json();
        parsedText = aiData.parsed_text || null;

        // Auto-merge extracted skills into candidate profile
        if (Array.isArray(aiData.extracted_skills) && aiData.extracted_skills.length > 0) {
          const mergedSkills = Array.from(
            new Set([...profile.skills, ...aiData.extracted_skills]),
          );
          await this.prisma.candidateProfile.update({
            where: { id: profile.id },
            data: { skills: mergedSkills },
          });

          
        }
      }
    } catch {
      // Continue upload even if AI service is temporarily unreachable
    }

    const existingCount = await this.prisma.resume.count({
      where: { candidateId: profile.id },
    });

    return this.prisma.resume.create({
      data: {
        candidateId: profile.id,
        fileName: file.originalname,
        fileKey,
        mimeType: file.mimetype,
        fileSize: file.size,
        isDefault: existingCount === 0,
        parsedText,
      },
    });
  }

  async listMyResumes(userId: string) {
    const profile = await this.getCandidateOrThrow(userId);
    return this.prisma.resume.findMany({
      where: { candidateId: profile.id },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async setDefaultResume(userId: string, resumeId: string) {
    const profile = await this.getCandidateOrThrow(userId);
    const resume = await this.prisma.resume.findFirst({
      where: { id: resumeId, candidateId: profile.id },
    });
    if (!resume) throw new NotFoundException('Resume not found');

    await this.prisma.$transaction([
      this.prisma.resume.updateMany({
        where: { candidateId: profile.id },
        data: { isDefault: false },
      }),
      this.prisma.resume.update({
        where: { id: resumeId },
        data: { isDefault: true },
      }),
    ]);

    return { message: 'Default resume updated' };
  }

  async getResumeFile(resumeId: string) {
    const resume = await this.prisma.resume.findUnique({ where: { id: resumeId } });
    if (!resume) throw new NotFoundException('Resume not found');

    const fullPath = path.join(this.storageDir, resume.fileKey);
    return { resume, fullPath };
  }

  async deleteResume(userId: string, resumeId: string) {
    const profile = await this.getCandidateOrThrow(userId);
    const resume = await this.prisma.resume.findFirst({
      where: { id: resumeId, candidateId: profile.id },
    });
    if (!resume) throw new NotFoundException('Resume not found');

    const fullPath = path.join(this.storageDir, resume.fileKey);
    await fs.unlink(fullPath).catch(() => {});
    await this.prisma.resume.delete({ where: { id: resumeId } });

    return { message: 'Resume deleted' };
  }
}
