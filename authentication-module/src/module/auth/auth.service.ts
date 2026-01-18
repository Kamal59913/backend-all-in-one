import { Injectable, Req, Res } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { first } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateOAuthLogin(profile: any,provider: "google" | "facebook" | "github" | "local") {
    //Find user by email
    let user = await this.usersService.findByEmail(profile.email);

    if (user) {
      // Update user details every time they log in
      user.firstName = profile.firstName;
      user.lastName = profile.lastName;
      user.accessToken = profile.accessToken;
      user.refreshToken = profile.refreshToken;
      user.profileImage = profile.profileImage;
      user.provider = provider;
      await user.save();
    } else {
      // Create new user if they don’t exist
      user = await this.usersService.createUser({
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        accessToken: profile.accessToken,
        refreshToken: profile.refreshToken,
        profileImage: profile.profileImage,
        provider,
      });
    }
    return user;
  }

  createJwtToken(user: any) {
    const payload = {  _id: user._id , email: user.email};
    return { jwtAccessToken: this.jwtService.sign(payload) };
  }

  logout(@Res() res) {
    res.clearCookie('auth_token', { path: '/' });
    res.json({ message: 'Logged out successfully' });
  }
}
