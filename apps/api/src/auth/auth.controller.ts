import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { IsEnum, IsString, Matches } from 'class-validator';
import { UserRole } from '@surakshasetu/shared';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

class RequestOtpDto {
  @IsString()
  @Matches(/^\+?\d{10,15}$/)
  phone!: string;
}

class VerifyOtpDto {
  @IsString()
  @Matches(/^\+?\d{10,15}$/)
  phone!: string;

  @IsString()
  @Matches(/^\d{6}$/)
  otp!: string;
}

class DemoLoginDto {
  @IsEnum(UserRole)
  role!: UserRole;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('otp/request')
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto.phone);
  }

  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.phone, dto.otp);
  }

  @Post('demo-login')
  demoLogin(@Body() dto: DemoLoginDto) {
    return this.authService.demoLogin(dto.role);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: { user: unknown }) {
    return req.user;
  }
}

