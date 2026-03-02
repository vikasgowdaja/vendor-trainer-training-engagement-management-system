import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  health() {
    return {
      status: 'ok',
      service: 'TrainERP API',
      timestamp: new Date().toISOString(),
    };
  }
}
