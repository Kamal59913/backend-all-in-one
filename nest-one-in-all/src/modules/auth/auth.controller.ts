import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  UseGuards,
  Patch,
  Query,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegistrationService } from './registration.service';
import { PasswordService } from './password.service';
import {
  SignInDto,
  AuthResponseDto,
  ProfileResponseDto,
  UpdatePasswordDto,
  GenericAuthResponseDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  SignupDto,
  VerifySignupOtpDto,
  VerifyOtpDto,
  ResetPasswordOtpDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from '../../core/guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly registrationService: RegistrationService,
    private readonly passwordService: PasswordService,
  ) {}

  // --- SIGNUP (Token Based) ---
  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.registrationService.signupTokenBased(signupDto);
  }

  @Get('complete-signup')
  async completeSignup(
    @Query('token') token: string,
  ): Promise<AuthResponseDto> {
    return this.registrationService.completeSignup(token);
  }

  // --- SIGNUP (OTP Based) ---
  @Post('signup-otp')
  async signupOtp(@Body() signupDto: SignupDto) {
    return this.registrationService.signupOtpBased(signupDto);
  }

  @Post('verify-signup-otp')
  async verifySignupOtp(
    @Body() verifyDto: VerifySignupOtpDto,
  ): Promise<AuthResponseDto> {
    return this.registrationService.verifySignupOtp(verifyDto);
  }

  // --- SIGNIN ---
  @Post('signin')
  async signin(@Body() signInDto: SignInDto): Promise<AuthResponseDto> {
    return this.authService.signin(signInDto);
  }

  // --- PROFILE ---
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Req() req: any): Promise<ProfileResponseDto> {
    return this.authService.getUserDetails(req.user.id);
  }

  // --- PASSWORD MANAGEMENT ---
  @UseGuards(JwtAuthGuard)
  @Patch('update-password')
  async updatePassword(
    @Req() req: any,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ): Promise<GenericAuthResponseDto> {
    return this.passwordService.updatePassword(req.user.id, updatePasswordDto);
  }

  @Post('forgot-password')
  async forgotPassword(
    @Body() forgotDto: ForgotPasswordDto,
  ): Promise<GenericAuthResponseDto> {
    return this.passwordService.forgotPassword(forgotDto);
  }

  @Post('forgot-password-otp')
  async forgotPasswordOtp(
    @Body() forgotDto: ForgotPasswordDto,
  ): Promise<GenericAuthResponseDto> {
    return this.passwordService.forgotPasswordOtp(forgotDto);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() verifyDto: VerifyOtpDto): Promise<any> {
    return this.passwordService.verifyOtp(verifyDto);
  }

  @Post('reset-password')
  async resetPassword(
    @Body() resetDto: ResetPasswordDto,
  ): Promise<GenericAuthResponseDto> {
    return this.passwordService.resetPassword(resetDto);
  }

  @Post('reset-password-otp')
  async resetPasswordOtp(
    @Body() resetDto: ResetPasswordOtpDto,
  ): Promise<GenericAuthResponseDto> {
    return this.passwordService.resetPasswordOtp(resetDto);
  }
}
