import { IsEnum } from 'class-validator';
import { ApplicationStatus } from '../../generated/prisma/enums';

export class UpdateApplicationStatusDto {
  @IsEnum([
    ApplicationStatus.APPLIED,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.INTERVIEW_SCHEDULED,
    ApplicationStatus.REJECTED,
    ApplicationStatus.HIRED,
  ])
  status: ApplicationStatus;
}
