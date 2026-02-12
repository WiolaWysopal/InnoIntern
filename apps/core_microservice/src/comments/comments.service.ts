import { Injectable } from '@nestjs/common';

@Injectable()
export class CommentsService {
  health() {
    return { ok: true, module: 'comments' };
  }
}
