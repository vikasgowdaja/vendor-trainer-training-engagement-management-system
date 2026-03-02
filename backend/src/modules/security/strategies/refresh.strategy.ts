import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class RefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(configService: ConfigService) {
    super(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([
          (request) => request?.cookies?.refreshToken,
          ExtractJwt.fromAuthHeaderAsBearerToken(),
        ]),
        ignoreExpiration: false,
        secretOrKey: configService.get<string>('jwt.refreshSecret') ?? 'change_me_refresh',
        passReqToCallback: true,
      } as any,
    );
  }

  validate(request: { cookies?: Record<string, string> }, payload: { sub: string; email: string; role: string }) {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      refreshToken: request.cookies?.refreshToken,
    };
  }
}