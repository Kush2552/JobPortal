import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateJobDto } from './create-job.dto';
import { JobStatus } from '../../generated/prisma/enums';

export class UpdateJobDto extends PartialType(CreateJobDto) {
  @IsEnum(JobStatus)
  @IsOptional()
  status?: JobStatus;
}
