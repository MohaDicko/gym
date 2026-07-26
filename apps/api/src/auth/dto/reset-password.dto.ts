// apps/api/src/auth/dto/reset-password.dto.ts
import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ description: 'Token JWT reçu par email (valide 1h)' })
  @IsString()
  token!: string;

  @ApiProperty({ example: 'NouveauPass123!', description: 'Nouveau mot de passe (min. 6 caractères)' })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  @MaxLength(100)
  newPassword!: string;
}
