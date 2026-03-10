import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-facebook';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FacebookStoreStrategy extends PassportStrategy(Strategy, 'facebook-store') {
  constructor(configService: ConfigService) {
    const clientID = configService.get<string>('FACEBOOK_APP_ID') || 'unset';
    const clientSecret = configService.get<string>('FACEBOOK_APP_SECRET') || 'unset';
    const callbackURL = configService.get<string>('STORE_AUTH_CALLBACK_URL') || 'http://localhost:8002';
    super({
      clientID,
      clientSecret,
      callbackURL: `${callbackURL.replace(/\/$/, '')}/store/auth/facebook/callback`,
      profileFields: ['id', 'emails', 'displayName'],
      passReqToCallback: true,
    });
  }

  async validate(req: any, _accessToken: string, _refreshToken: string, profile: any, done: (err: Error | null, user?: any) => void) {
    const tenantId = req?.query?.state;
    if (!tenantId) {
      return done(new Error('Missing tenantId in OAuth state'), undefined);
    }
    const user = {
      tenantId,
      id: profile.id,
      email: profile.emails?.[0]?.value,
      displayName: profile.displayName,
    };
    done(null, user);
  }
}
