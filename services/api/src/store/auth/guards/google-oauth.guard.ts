import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleStoreAuthGuard extends AuthGuard('google-store') {
  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const tenantId = req.query?.tenantId;
    return { state: tenantId, session: false };
  }
}
