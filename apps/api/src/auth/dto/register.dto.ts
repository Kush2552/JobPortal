import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../generated/prisma/enums';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  fullName: string;

  @IsEnum([Role.CANDIDATE, Role.RECRUITER], {
    message: 'Role must be either CANDIDATE or RECRUITER',
  })
  role: Role;

  @IsString()
  @IsOptional()
  companyName?: string;
}
