/**
 * @jest-environment node
 */

/// <reference types="jest" />

import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import type { ExecutionContext } from '@nestjs/common';

describe('PostsController (integration)', () => {
  let app: INestApplication;

  const postsService = {
    health: jest.fn(() => ({
      ok: true,
      module: 'posts',
    })),

    feed: jest.fn(() => ({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    })),

    search: jest.fn(() => ({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
      q: 'test',
    })),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        {
          provide: PostsService,
          useValue: postsService,
        },
      ],
    })
      .overrideGuard(AccessTokenGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();

          req.user = {
            userId: 'user-1',
            profileId: 'profile-1',
          };

          return true;
        },
      })
      .compile();

    app = moduleRef.createNestApplication();

    await app.init();
  });
  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('/posts/health (GET)', async () => {
    const response = await request(app.getHttpServer())
      .get('/posts/health')
      .expect(200);

    expect(response.body).toEqual({
      ok: true,
      module: 'posts',
    });
  });

  it('/posts/feed (GET)', async () => {
    const response = await request(app.getHttpServer())
      .get('/posts/feed')
      .expect(200);

    expect(postsService.feed).toHaveBeenCalled();

    expect(response.body).toEqual({
      items: [],
      total: 0,
      page: 1,
      limit: 20,
    });
  });

  it('/posts/search (GET)', async () => {
    const response = await request(app.getHttpServer())
      .get('/posts/search?q=test')
      .expect(200);

    expect(postsService.search).toHaveBeenCalled();

    expect(response.body.q).toBe('test');
  });
});
