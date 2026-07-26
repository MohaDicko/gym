// apps/api/src/auth/dto/register.dto.ts
import { IsEmail, IsString, MinLength, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'admin@mongym.com', description: 'Email de l\'administrateur' })
  @IsEmail({}, { message: 'Adresse email invalide' })
  email!: string;

  @ApiProperty({ example: 'SecurePass123!', description: 'Mot de passe (min. 6 caractères)' })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  @MaxLength(100)
  password!: string;

  @ApiPropertyOptional({ example: 'Jean', description: 'Prénom de l\'administrateur' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Dupont', description: 'Nom de l\'administrateur' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @ApiProperty({ example: 'Mon Super Gym', description: 'Nom de votre organisation / salle de sport' })
  @IsString()
  @MinLength(2, { message: 'Le nom du gym doit contenir au moins 2 caractères' })
  @MaxLength(100)
  gymName!: string;
}
