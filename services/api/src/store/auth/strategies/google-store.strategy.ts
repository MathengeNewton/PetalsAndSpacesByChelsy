import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleStoreStrategy extends PassportStrategy(Strategy, 'google-store') {
  constructor(configService: ConfigService) {
    const clientID = configService.get<string>('GOOGLE_CLIENT_ID') || 'unset';
    const clientSecret = configService.get<string>('GOOGLE_CLIENT_SECRET') || 'unset';
    const callbackURL = configService.get<string>('STORE_AUTH_CALLBACK_URL') || 'http://localhost:8002';
    super({
      clientID,
      clientSecret,
      callbackURL: `${callbackURL.replace(/\/$/, '')}/store/auth/google/callback`,
      scope: ['email', 'profile'],
      passReqToCallback: true,
    });
  }

  async validate(req: any, _accessToken: string, _refreshToken: string, profile: any, done: (err: Error | null, user?: any) => void) {
    const tenantId = req?.query?.state;
    if (!tenantId) {
      return done(new Error('Missing tenantId in OAuth state'), undefined);
    }
    done(null, {
      tenantId,
      id: profile.id,
      email: profile.emails?.[0]?.value,
      displayName: profile.displayName || profile.name?.givenName,
    });
  }
}
