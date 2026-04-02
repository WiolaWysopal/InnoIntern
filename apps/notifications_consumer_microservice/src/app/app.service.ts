import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getData(): { message: string } {
    return { message: 'NOTIFICATIONS_CONSUMER_MICROSERVICE: Hello API' };
  }
}
