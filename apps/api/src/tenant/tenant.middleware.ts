import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const tenantId = req.headers['x-tenant-id'];
    // Attach tenantId to request object for later services/guards
    (req as any).tenantId = typeof tenantId === 'string' ? tenantId : undefined;
    next();
  }
}
