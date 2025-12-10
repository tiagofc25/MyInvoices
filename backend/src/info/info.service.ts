import { Injectable } from '@nestjs/common';

@Injectable()
export class InfoService {
  getInfo(): string {
    return 'CI/CD is working!';
  }
}
