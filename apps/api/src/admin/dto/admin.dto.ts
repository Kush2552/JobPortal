import { IsBoolean, IsEnum } from 'class-validator';
import { JobStatus } from '../../generated/prisma/enums';

export class UpdateUserStatusDto {
  @IsBoolean()
  isActive: boolean;
}

export class VerifyCompanyDto {
  @IsBoolean()
  isVerified: boolean;
}

export class UpdateJobStatusAdminDto {
  @IsEnum(JobStatus)
  status: JobStatus;
}
