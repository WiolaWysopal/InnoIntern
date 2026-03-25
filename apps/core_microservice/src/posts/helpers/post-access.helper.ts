import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostsRepository } from '../repository/posts.repository';

@Injectable()
export class PostAccessHelper {
  constructor(private readonly postsRepository: PostsRepository) {}

  async ensureCanAccessPost(postId: string, viewerProfileId: string) {
    const post = await this.postsRepository.findPostOwnerProfile(postId);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.profile.deleted) {
      throw new NotFoundException('Post not found');
    }

    if (post.profileId === viewerProfileId) {
      return post;
    }

    if (post.profile.isPublic) {
      return post;
    }

    const isFollower = await this.postsRepository.isAcceptedFollower(
      viewerProfileId,
      post.profileId
    );

    if (!isFollower) {
      throw new ForbiddenException('Access denied');
    }

    return post;
  }
}
