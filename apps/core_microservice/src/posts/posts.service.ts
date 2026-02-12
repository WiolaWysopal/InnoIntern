import { Injectable } from '@nestjs/common';

@Injectable()
export class PostsService {
  health() {
    return { ok: true, module: 'posts' };
  }
}
