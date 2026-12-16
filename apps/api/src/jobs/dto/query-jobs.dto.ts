import { IsEnum, IsOptional, IsString } from 'class-validator';
import { JobType } from '../../generated/prisma/enums';

export class QueryJobsDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsEnum(JobType)
  @IsOptional()
  jobType?: JobType;

  @IsString()
  @IsOptional()
  skill?: string;
}
