/// <reference types="jest" />

jest.mock('../notifications/notifications.service', () => ({
  NotificationsService: class {},
}));

import type { PostsRepository } from './repository/posts.repository';
import type { PostAccessHelper } from './helpers/post-access.helper';
import type { UsersRepository } from '../users/repository/users.repository';
import type { NotificationsService } from '../notifications/notifications.service';
import type { PostsCacheRepository } from './repository/posts-cache.repository';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PostsService } from './posts.service';

describe('PostsService', () => {
  const postsRepository = {
    create: jest.fn(),
    findAssetsOwnedByUser: jest.fn(),
    findManyByProfileId: jest.fn(),
    findBasicById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findFollowedProfileIds: jest.fn(),
    findFeedPosts: jest.fn(),
    findPostLike: jest.fn(),
    createPostLike: jest.fn(),
    deletePostLike: jest.fn(),
  };

  const postAccess = {
    ensureCanAccessPost: jest.fn(),
  };

  const usersRepository = {
    findProfileById: jest.fn(),
    findProfilesByUsernames: jest.fn(),
  };

  const notificationsService = {
    createAndEmit: jest.fn(),
  };

  const postsCacheRepository = {
    getFeed: jest.fn(),
    setFeed: jest.fn(),
    getSearch: jest.fn(),
    setSearch: jest.fn(),
    clearProfileCache: jest.fn(),
  };

  let service: PostsService;

  beforeEach(() => {
    jest.clearAllMocks();

    postsCacheRepository.getFeed.mockResolvedValue(null);
    postsCacheRepository.getSearch.mockResolvedValue(null);

    service = new PostsService(
      postsRepository as unknown as PostsRepository,
      postAccess as unknown as PostAccessHelper,
      usersRepository as unknown as UsersRepository,
      notificationsService as unknown as NotificationsService,
      postsCacheRepository as unknown as PostsCacheRepository
    );
  });

  it('should return health status', () => {
    expect(service.health()).toEqual({
      ok: true,
      module: 'posts',
    });
  });

  it('should return paginated feed', async () => {
    postsRepository.findFollowedProfileIds.mockResolvedValue(['profile-2']);
    postsRepository.findFeedPosts.mockResolvedValue({
      items: [{ id: 'post-1' }],
      total: 1,
    });

    const result = await service.feed(
      { profileId: 'profile-1' },
      { page: 1, limit: 10 }
    );

    expect(postsRepository.findFollowedProfileIds).toHaveBeenCalledWith(
      'profile-1'
    );

    expect(postsRepository.findFeedPosts).toHaveBeenCalledWith(
      {
        isArchived: false,
        profileId: { in: ['profile-1', 'profile-2'] },
      },
      {
        skip: 0,
        take: 10,
      }
    );

    expect(result).toEqual({
      items: [{ id: 'post-1' }],
      total: 1,
      page: 1,
      limit: 10,
    });
  });

  it('should throw BadRequestException for invalid feed page', async () => {
    await expect(
      service.feed({ profileId: 'profile-1' }, { page: 0, limit: 10 })
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should throw BadRequestException when search query is empty', async () => {
    await expect(
      service.search({ profileId: 'profile-1' }, '   ')
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should create post without notifications when content has no mentions', async () => {
    postsRepository.create.mockResolvedValue({
      id: 'post-1',
      content: 'hello world',
    });

    const result = await service.create(
      {
        content: 'hello world',
      },
      {
        userId: 'user-1',
        profileId: 'profile-1',
      }
    );

    expect(postsRepository.create).toHaveBeenCalled();
    expect(usersRepository.findProfilesByUsernames).not.toHaveBeenCalled();
    expect(notificationsService.createAndEmit).not.toHaveBeenCalled();

    expect(result).toEqual({
      id: 'post-1',
      content: 'hello world',
    });
  });

  it('should notify mentioned users except post author', async () => {
    postsRepository.create.mockResolvedValue({
      id: 'post-1',
      content: 'hello @john @anna',
    });

    usersRepository.findProfilesByUsernames.mockResolvedValue([
      {
        id: 'profile-1',
        userId: 'user-1',
        username: 'john',
      },
      {
        id: 'profile-2',
        userId: 'user-2',
        username: 'anna',
      },
    ]);

    await service.create(
      {
        content: 'hello @john @anna',
      },
      {
        userId: 'user-1',
        profileId: 'profile-1',
      }
    );

    expect(usersRepository.findProfilesByUsernames).toHaveBeenCalledWith([
      'john',
      'anna',
    ]);

    expect(notificationsService.createAndEmit).toHaveBeenCalledTimes(1);
    expect(notificationsService.createAndEmit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'mention',
        data: expect.objectContaining({
          postId: 'post-1',
          mentionedProfileId: 'profile-2',
          mentionedUsername: 'anna',
        }),
      }),
      { userId: 'user-2' }
    );
  });

  it('should throw NotFoundException when removing missing post', async () => {
    postsRepository.findBasicById.mockResolvedValue(null);

    await expect(
      service.remove('post-1', { profileId: 'profile-1' })
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should throw BadRequestException when post is already liked', async () => {
    postAccess.ensureCanAccessPost.mockResolvedValue({ id: 'post-1' });
    postsRepository.findPostLike.mockResolvedValue({ id: 'like-1' });

    await expect(
      service.likePost('post-1', {
        userId: 'user-1',
        profileId: 'profile-1',
      })
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should return cached feed without querying repository', async () => {
    postsCacheRepository.getFeed.mockResolvedValue({
      items: [{ id: 'cached-post' }],
      total: 1,
      page: 1,
      limit: 10,
    });

    const result = await service.feed(
      { profileId: 'profile-1' },
      { page: 1, limit: 10 }
    );

    expect(postsRepository.findFeedPosts).not.toHaveBeenCalled();

    expect(result).toEqual({
      items: [{ id: 'cached-post' }],
      total: 1,
      page: 1,
      limit: 10,
    });
  });
});
