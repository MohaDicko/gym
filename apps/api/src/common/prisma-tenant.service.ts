import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

/**
 * Service that wraps Prisma calls with a dynamic PostgreSQL schema based on the tenant id.
 * It sets the `search_path` before executing the supplied callback and resets it
 * to the default schema afterwards. This enables schema‑per‑tenant isolation
 * without having to duplicate schema logic in every service.
 */
@Injectable()
export class PrismaTenantService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Execute a Prisma operation inside the context of a specific tenant schema.
   * @param tenantId The tenant identifier (schema name).
   * @param fn The async function performing Prisma queries.
   */
  async withTenant<T>(tenantId: string, fn: () => Promise<T>): Promise<T> {
    // Switch to the tenant's schema. Using $executeRawUnsafe because
    // schema names cannot be parameterised safely.
    await this.prisma.$executeRawUnsafe(`SET search_path TO "${tenantId}"`);
    try {
      return await fn();
    } finally {
      // Reset to the default schema (public) to avoid leaking across requests.
      await this.prisma.$executeRawUnsafe('SET search_path TO public');
    }
  }
}
