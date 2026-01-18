import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {
    super({
      clientID: configService.get('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get('GOOGLE_CALLBACK_URL'),
      scope: ['openid', 'profile', 'email'], // ✅ Ensure correct scope
      session: false,
      passReqToCallback: true, // ✅ Remember this requires 'req' as the first param in validate()
    });
  }

  async validate(
    req: any, // ✅ Fix: Add 'req'
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    if (!profile) {
      return done(new Error('Google profile not found'), null);
    }

    console.log('Google Profile:', profile); // ✅ Debug to check what Google sends

    const { name, emails, photos } = profile;

    const userToSend = {
      email: emails?.[0]?.value || null,
      firstName: name?.givenName || null,
      lastName: name?.familyName || null,
      profileImage: photos?.[0]?.value || null,
      accessToken,
      refreshToken,
    };

    console.log('here is the thing', userToSend);

    const user = await this.authService.validateOAuthLogin(userToSend, 'google');
    done(null, user);
  }
}
