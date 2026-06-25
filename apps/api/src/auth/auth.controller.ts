import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { InviteStaffDto } from './dto/invite-staff.dto.js';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import type { Request } from 'express';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new patron account' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto, '00000000-0000-0000-0000-000000000001');
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  async login(@Body() dto: LoginDto, @Req() request: Request) {
    const user = await this.authService.validateUser(dto.email, dto.password);
    return this.authService.login(user, request);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshTokens(refreshToken);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset email' })
  async forgotPassword(@Body() _dto: ForgotPasswordDto) {
    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    const success = await this.authService.resetPassword(dto.token, dto.newPassword);
    if (!success) {
      return { message: 'Invalid or expired token.' };
    }
    return { message: 'Password has been reset successfully.' };
  }

  @Post('invite-staff')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard, PermissionsGuard)
  @RequirePermissions('*')
  @ApiOperation({ summary: 'Invite a staff member (admin only)' })
  async inviteStaff(@Body() dto: InviteStaffDto, @CurrentUser() user: { sub: string }) {
    return this.authService.inviteStaff(dto, user.sub);
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get current user profile' })
  async me(@CurrentUser() user: { sub: string; email: string; roles: string[]; permissions: string[] }) {
    return {
      id: user.sub,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions
    };
  }
}
