  import { Controller, Get, Query, Req, Res, UseGuards } from '@nestjs/common';
  import { GoogleAuthGuard } from './guards/google.guard';
  import { AuthService } from './auth.service';
  import { JwtAuthGuard } from './guards/jwtGuard.guard';
  import { AuthGuard } from '@nestjs/passport';
  import passport from 'passport';

  @Controller('auth')
  export class AuthController {
    constructor(private authService: AuthService) {}

    @Get('google')
    @UseGuards(GoogleAuthGuard)
    googleLogin() {
      return 'Redirecting to Google Login...'; // This triggers Passport authentication
    }
  
    @Get('google/redirect')
    @UseGuards(GoogleAuthGuard)
    async googleAuthCallback(@Req() req, @Res() res) {
      const token = await this.authService.createJwtToken(req.user);
      res.cookie('auth_token', token.jwtAccessToken, {
        httpOnly: true,  
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000,  // 1 day
      });
      res.redirect('http://localhost:8080/auth/dashboard')
    }

    @Get('dashboard')
    @UseGuards(JwtAuthGuard)
    async dashboard(@Req() req) {
      console.log("Here we wanted to see", req.user)
      return `you are logged in and on dashboard page ${req.user.firstName}` ;
      // Redirects to Google Login Page
    }

  @Get('google/logout')
  async logout(@Req() req, @Res() res, next) {
    req.logout((err) => {
      if (err) {
        console.error('Logout error:', err);
        return res.status(500).json({ message: 'Logout failed' });
      }

      req.session.destroy(() => {
        res.clearCookie('connect.sid'); // Remove session cookie
        res.clearCookie('auth_token', { path: '/' }); // Remove JWT from cookies
        res.json({ message: 'Logged out successfully' });
      });
    });
  }

  }
