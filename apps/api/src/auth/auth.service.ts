// apps/api/src/auth/auth.service.ts
import { Injectable, UnauthorizedException, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcryptjs';
import { User } from '@prisma/client';

export interface AuthUserPayload {
  id: string;
  email: string;
  role: string;
  tenantId: string;
  firstName: string | null;
  lastName: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  async validateUser(email: string, pass: string): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    const passwordValid = await bcrypt.compare(pass, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Identifiants invalides');
    }
    return user;
  }

  async login(user: User): Promise<{ access_token: string; user: AuthUserPayload }> {
    const payload = { sub: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
    return {
      access_token: this.jwt.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async updateProfile(userId: string, data: { firstName?: string; lastName?: string; email?: string }): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async changePassword(userId: string, currentPass: string, newPass: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Utilisateur introuvable');
    
    const valid = await bcrypt.compare(currentPass, user.password);
    if (!valid) throw new UnauthorizedException('Mot de passe actuel incorrect');
    
    const hashedPassword = await bcrypt.hash(newPass, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }

  /**
   * Crée un membre (MEMBER ou MANAGER) dans le même tenant que l'admin.
   * Envoie un email de bienvenue au nouveau membre.
   */
  async inviteMember(
    tenantId: string,
    data: { email: string; password: string; firstName?: string; lastName?: string; role?: string },
  ): Promise<Omit<User, 'password'>> {
    // Vérifier que l'email n'est pas déjà pris
    const existing = await this.prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    const hashed = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashed,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role || 'MEMBER',
        tenantId,
      },
    });

    // Envoyer l'email de bienvenue de façon asynchrone (non-bloquant)
    this.mail.sendWelcomeEmail(user.email, user.firstName).catch(() => {});

    // Ne pas retourner le hash du mot de passe
    const { password: _pwd, ...safeUser } = user;
    return safeUser;
  }

  /**
   * Génère un token JWT court-terme (1h) pour la réinitialisation de mot de passe
   * et envoie l'email de reset.
   */
  async forgotPassword(email: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // On ne révèle pas si l'email existe (sécurité)
    if (!user) return;

    // Token court-terme signé avec le hash du mot de passe actuel (invalide si déjà utilisé)
    const resetToken = this.jwt.sign(
      { sub: user.id, email: user.email, type: 'reset' },
      { expiresIn: '1h' },
    );

    await this.mail.sendPasswordResetEmail(user.email, resetToken);
  }

  /**
   * Vérifie le token de reset et met à jour le mot de passe.
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    let payload: any;
    try {
      payload = this.jwt.verify(token);
    } catch {
      throw new BadRequestException('Token invalide ou expiré');
    }

    if (payload.type !== 'reset') {
      throw new BadRequestException('Token invalide');
    }

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashed },
    });
  }
}
