import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { SessionCookieService } from '../shared/http/session-cookie.service';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CompleteDeviceLimitLoginDto } from './dto/complete-device-limit-login.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from './guards/auth.guard';
import type { AuthenticatedRequest, AuthenticatedUser } from './types/authenticated-request.type';

const REMEMBER_ME_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cookieService: SessionCookieService,
  ) {}

  @Throttle({ default: { limit: 20, ttl: 900_000 } })
  @Post('register')
  async register(@Body() dto: RegisterDto, @Req() req: Request) {
    const user = await this.authService.register(dto, this.contextFromRequest(req));
    return { data: user };
  }

  @Post('verify-email')
  @HttpCode(200)
  async verifyEmail(@Body() dto: VerifyEmailDto, @Req() req: Request) {
    const result = await this.authService.verifyEmail(dto.token, this.contextFromRequest(req));
    return { data: result };
  }

  @Post('resend-verification')
  @HttpCode(200)
  async resendVerification(@Body() dto: ResendVerificationDto, @Req() req: Request) {
    const result = await this.authService.resendVerification(
      dto.email,
      this.contextFromRequest(req),
    );
    return { data: result };
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto, this.contextFromRequest(req));

    if (result.status === 'device_limit') {
      return {
        data: {
          status: 'device_limit',
          loginAttemptToken: result.loginAttemptToken,
          activeSessions: result.activeSessions,
        },
      };
    }

    const ttl = dto.rememberMe ? REMEMBER_ME_TTL_MS : DEFAULT_SESSION_TTL_MS;
    this.cookieService.setSessionCookie(res, result.token, ttl);
    return { data: result.user };
  }

  @Post('login/device-limit')
  @HttpCode(200)
  async completeDeviceLimitLogin(
    @Body() dto: CompleteDeviceLimitLoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.completeDeviceLimitLogin(
      dto.loginAttemptToken,
      dto.disconnectSessionId,
      this.contextFromRequest(req),
    );
    this.cookieService.setSessionCookie(res, result.token, DEFAULT_SESSION_TTL_MS);
    return { data: result.user };
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async logout(@Req() req: AuthenticatedRequest, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(req.sessionId, req.user.id, this.contextFromRequest(req));
    this.cookieService.clearSessionCookie(res);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: AuthenticatedUser) {
    return { data: user };
  }

  @Post('forgot-password')
  @HttpCode(200)
  async forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    const result = await this.authService.forgotPassword(dto.email, this.contextFromRequest(req));
    return { data: result };
  }

  @Post('reset-password')
  @HttpCode(200)
  async resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    const result = await this.authService.resetPassword(
      dto.token,
      dto.newPassword,
      this.contextFromRequest(req),
    );
    return { data: result };
  }

  @Post('change-password')
  @HttpCode(200)
  @UseGuards(AuthGuard)
  async changePassword(@Body() dto: ChangePasswordDto, @Req() req: AuthenticatedRequest) {
    await this.authService.changePassword(
      req.user.id,
      dto.currentPassword,
      dto.newPassword,
      this.contextFromRequest(req),
    );
    return { data: { changed: true } };
  }

  @Get('sessions')
  @UseGuards(AuthGuard)
  async listSessions(@Req() req: AuthenticatedRequest) {
    const sessions = await this.authService.listSessions(req.user.id, req.sessionId);
    return { data: sessions };
  }

  @Delete('sessions/:id')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async disconnectSession(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    await this.authService.disconnectSession(req.user.id, id, this.contextFromRequest(req));
  }

  @Throttle({ default: { limit: 3, ttl: 3_600_000 } })
  @Post('account/delete')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async deleteAccount(
    @Body() dto: DeleteAccountDto,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.deleteAccount(
      req.user.id,
      req.sessionId,
      dto.confirmation,
      this.contextFromRequest(req),
    );
    this.cookieService.clearSessionCookie(res);
  }

  private contextFromRequest(req: Request) {
    return {
      ipAddress: req.ip ?? null,
      userAgent: (req.headers['user-agent'] as string | undefined) ?? null,
    };
  }
}
