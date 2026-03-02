import { Body, Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtRefreshGuard } from '../../common/guards/jwt-refresh.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { SecurityService } from './security.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { CredentialDto } from './dto/credential.dto';

const refreshCookieName = 'refreshToken';

@Controller('auth')
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  @Post('register')
  async register(@Body() dto: RegisterUserDto, @Res({ passthrough: true }) response: Response) {
    const tokens = await this.securityService.register(dto);
    this.writeRefreshCookie(response, tokens.refreshToken);
    return { accessToken: tokens.accessToken };
  }

  @Post('login')
  async signIn(@Body() dto: CredentialDto, @Res({ passthrough: true }) response: Response) {
    const tokens = await this.securityService.signIn(dto);
    this.writeRefreshCookie(response, tokens.refreshToken);
    return { accessToken: tokens.accessToken };
  }

  @Post('refresh')
  @UseGuards(JwtRefreshGuard)
  async refresh(@CurrentUser() user: { id: string; refreshToken: string }, @Res({ passthrough: true }) response: Response) {
    const tokens = await this.securityService.refresh(user.id, user.refreshToken);
    this.writeRefreshCookie(response, tokens.refreshToken);
    return { accessToken: tokens.accessToken };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async signOut(@CurrentUser() user: { id: string }, @Res({ passthrough: true }) response: Response) {
    await this.securityService.signOut(user.id);
    response.clearCookie(refreshCookieName);
    return { success: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: { id: string; email: string; role: string }) {
    return user;
  }

  private writeRefreshCookie(response: Response, refreshToken: string) {
    response.cookie(refreshCookieName, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}