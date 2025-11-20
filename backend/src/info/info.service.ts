import { Injectable } from '@nestjs/common';

@Injectable()
export class InfoService {
  getInfo() {
    return { message: 'Hello from NestJS!' };
  }
}
