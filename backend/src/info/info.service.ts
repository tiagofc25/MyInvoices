import { Injectable } from '@nestjs/common';

@Injectable()
export class InfoService {
  getInfo(): string {
    return 'Hello from NestJS double binkls!';
  }
}
