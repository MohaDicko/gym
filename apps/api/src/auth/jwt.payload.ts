// apps/api/src/auth/jwt.payload.ts
export interface JwtPayload {
  sub: string;     // user id
  email: string;
  role: string;
  tenantId: string;
}
