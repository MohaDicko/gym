// apps/api/src/auth/dto/invite-member.dto.ts
import { IsEmail, IsString, IsOptional, IsIn, MaxLength, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InviteMemberDto {
  @ApiProperty({ example: 'membre@gym.com', description: 'Email du nouveau membre' })
  @IsEmail({}, { message: 'Adresse email invalide' })
  email!: string;

  @ApiProperty({ example: 'TempPass123!', description: 'Mot de passe provisoire (min. 6 caractères)' })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
  @MaxLength(100)
  password!: string;

  @ApiPropertyOptional({ example: 'Marie', description: 'Prénom du membre' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Martin', description: 'Nom du membre' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @ApiPropertyOptional({ enum: ['MEMBER', 'MANAGER'], default: 'MEMBER', description: 'Rôle attribué' })
  @IsOptional()
  @IsIn(['MEMBER', 'MANAGER'], { message: 'Le rôle doit être MEMBER ou MANAGER' })
  role?: string;
}
