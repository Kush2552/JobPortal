import { IsOptional, IsString } from 'class-validator';

export class UpdateRecruiterDto {
  @IsString()
  @IsOptional()
  fullName?: string;

  @IsString()
  @IsOptional()
  title?: string;
}
