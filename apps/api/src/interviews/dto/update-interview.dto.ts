import { PartialType } from '@nestjs/mapped-types';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateInterviewDto } from './create-interview.dto';
import { InterviewStatus } from '../../generated/prisma/enums';

export class UpdateInterviewDto extends PartialType(CreateInterviewDto) {
  @IsEnum(InterviewStatus)
  @IsOptional()
  status?: InterviewStatus;
}
