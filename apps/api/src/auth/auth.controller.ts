// apps/api/src/auth/auth.controller.ts
import {
  Controller, Post, Get, Body, UseGuards, Req, Res,
  HttpCode, HttpStatus, ConflictException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorator';
import { Role } from './role.enum';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { JwtPayload } from './jwt.payload';

// DTOs validés
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  // ─── Auth de base ───────────────────────────────────────────────────────────

  /**
   * POST /auth/login
   * Limite : 10 tentatives par minute par IP (sécurité brute-force)
   */
  @ApiOperation({ summary: 'Connexion utilisateur — retourne un JWT' })
  @ApiResponse({ status: 200, description: 'Connexion réussie, retourne access_token + user' })
  @ApiResponse({ status: 401, description: 'Identifiants invalides' })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(loginDto.email, loginDto.password);
    return this.authService.login(user);
  }

  /**
   * POST /auth/register
   * Crée un Tenant + un User ADMIN, retourne un JWT.
   * Limite : 5 inscriptions par minute par IP.
   */
  @ApiOperation({ summary: 'Inscription — crée un Tenant + un Admin, retourne un JWT' })
  @ApiResponse({ status: 201, description: 'Tenant + Admin créés avec succès' })
  @ApiResponse({ status: 409, description: 'Email déjà utilisé' })
  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async register(@Body() registerDto: RegisterDto) {
    // Vérifier que l'email n'est pas déjà pris
    const existing = await this.prisma.user.findUnique({ where: { email: registerDto.email } });
    if (existing) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    // Créer le tenant (organisation / gym)
    const tenant = await this.prisma.tenant.create({
      data: { name: registerDto.gymName },
    });

    // Créer l'utilisateur ADMIN de ce tenant
    const hashed = await bcrypt.hash(registerDto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        password: hashed,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        role: 'ADMIN',
        tenantId: tenant.id,
      },
    });

    return this.authService.login(user);
  }

  // ─── Profil utilisateur ──────────────────────────────────────────────────────

  /** GET /auth/me — Retourne l'utilisateur courant */
  @ApiOperation({ summary: 'Retourne le profil de l\'utilisateur authentifié' })
  @ApiBearerAuth('JWT')
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: Request) {
    const jwtUser = (req as any).user;
    return this.prisma.user.findUnique({
      where: { id: jwtUser.userId },
      select: {
        id: true,
        email: true,
        role: true,
        tenantId: true,
        firstName: true,
        lastName: true,
      },
    });
  }

  /** GET /auth/users — Liste les users du même tenant */
  @ApiOperation({ summary: 'Liste tous les utilisateurs du même tenant' })
  @ApiBearerAuth('JWT')
  @Get('users')
  @UseGuards(JwtAuthGuard)
  async users(@Req() req: Request) {
    const jwtUser = (req as any).user;
    return this.prisma.user.findMany({
      where: { tenantId: jwtUser.tenantId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /** POST /auth/profile — Met à jour firstName, lastName, email */
  @ApiOperation({ summary: 'Met à jour le profil utilisateur' })
  @ApiBearerAuth('JWT')
  @Post('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Req() req: Request, @Body() body: UpdateProfileDto) {
    const user = (req as any).user as JwtPayload;
    return this.authService.updateProfile(user.sub, body);
  }

  /** POST /auth/change-password — Change le mot de passe */
  @ApiOperation({ summary: 'Modifie le mot de passe de l\'utilisateur' })
  @ApiBearerAuth('JWT')
  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(@Req() req: Request, @Body() body: ChangePasswordDto) {
    const user = (req as any).user as JwtPayload;
    await this.authService.changePassword(user.sub, body.currentPass, body.newPass);
    return { success: true };
  }

  /** POST /auth/logout — Efface le cookie token */
  @ApiOperation({ summary: 'Déconnexion (efface le cookie)' })
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('token');
    return { message: 'Déconnecté avec succès' };
  }

  // ─── Gestion des membres (ADMIN / MANAGER) ───────────────────────────────────

  /**
   * POST /auth/invite-member
   * Crée un User (MEMBER ou MANAGER) dans le même tenant.
   * Réservé aux ADMIN et MANAGER.
   */
  @ApiOperation({ summary: 'Invite un membre ou manager dans le tenant (ADMIN/MANAGER uniquement)' })
  @ApiBearerAuth('JWT')
  @Post('invite-member')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.MANAGER)
  async inviteMember(@Req() req: Request, @Body() body: InviteMemberDto) {
    const jwtUser = (req as any).user;
    return this.authService.inviteMember(jwtUser.tenantId, body);
  }

  // ─── Réinitialisation de mot de passe ────────────────────────────────────────

  /**
   * POST /auth/forgot-password
   * Envoie un email de réinitialisation.
   */
  @ApiOperation({ summary: 'Demande de réinitialisation de mot de passe (envoie un email)' })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async forgotPassword(@Body() body: ForgotPasswordDto) {
    await this.authService.forgotPassword(body.email);
    // Toujours retourner un succès pour ne pas révéler l'existence de l'email
    return { message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' };
  }

  /**
   * POST /auth/reset-password
   * Réinitialise le mot de passe avec le token reçu par email.
   */
  @ApiOperation({ summary: 'Réinitialise le mot de passe via le token reçu par email' })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() body: ResetPasswordDto) {
    await this.authService.resetPassword(body.token, body.newPassword);
    return { message: 'Mot de passe réinitialisé avec succès.' };
  }
}
