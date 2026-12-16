import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateInterviewDto {
  @IsDateString()
  @IsNotEmpty()
  scheduledAt: string;

  @IsInt()
  @Min(10)
  @IsOptional()
  durationMins?: number;

  @IsString()
  @IsNotEmpty()
  meetingLink: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
