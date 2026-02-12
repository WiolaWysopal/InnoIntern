import { Injectable } from '@nestjs/common';

@Injectable()
export class ChatsService {
  health() {
    return { ok: true, module: 'chats' };
  }
}
