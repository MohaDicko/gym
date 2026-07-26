// apps/api/src/auth/dto/forgot-password.dto.ts
import { IsEmail } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'admin@gym.com', description: 'Email du compte à réinitialiser' })
  @IsEmail({}, { message: 'Adresse email invalide' })
  email!: string;
}
