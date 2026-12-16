import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateApplicationDto {
  @IsUUID()
  @IsNotEmpty()
  jobId: string;

  @IsUUID()
  @IsOptional()
  resumeId?: string;

  @IsString()
  @IsOptional()
  coverLetter?: string;
}
