import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { BadRequestException } from '@nestjs/common';
import { Req, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import type { Request } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';

type CoreUser = { userId: string; profileId: string };
type RequestWithUser = Request & { user?: CoreUser };

@ApiBearerAuth('access-token')
@UseGuards(AccessTokenGuard)
@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @ApiOperation({ summary: 'Healthcheck' })
  @Get('health')
  health() {
    return this.postsService.health();
  }

  private getCtx(req: RequestWithUser) {
    const user = req.user;

    if (!user?.userId || !user?.profileId) {
      throw new Error('Missing req.user (AccessTokenGuard required)');
    }

    return {
      userId: user.userId,
      profileId: user.profileId,
    };
  }

  // PAGINATION

  @ApiOperation({ summary: 'Get feed based on follows' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @Get('feed')
  feed(
    @Req() req: RequestWithUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    const { profileId } = this.getCtx(req);

    return this.postsService.feed(
      { profileId },
      {
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      }
    );
  }

  @ApiOperation({ summary: 'Search posts content' })
  @ApiQuery({ name: 'q', required: true, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @Get('search')
  search(
    @Req() req: RequestWithUser,
    @Query('q') q: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    const { profileId } = this.getCtx(req);
    if (!q?.trim()) throw new BadRequestException('Missing q query param');

    return this.postsService.search({ profileId }, q, {
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @ApiOperation({ summary: 'Create post' })
  @Post()
  create(@Body() dto: CreatePostDto, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.postsService.create(dto, ctx);
  }

  @ApiOperation({ summary: 'Get posts list' })
  @ApiQuery({ name: 'includeArchived', required: false, type: Boolean })
  @Get()
  findAll(
    @Req() req: RequestWithUser,
    @Query('includeArchived') includeArchived?: string
  ) {
    const { profileId } = this.getCtx(req);

    return this.postsService.findAll(
      { profileId },
      { includeArchived: includeArchived === 'true' }
    );
  }

  @ApiOperation({ summary: 'Get posts by profile id' })
  @ApiParam({ name: 'profileId', type: String })
  @Get('profile/:profileId')
  findByProfile(
    @Param('profileId') profileId: string,
    @Req() req: RequestWithUser
  ) {
    const { profileId: viewerProfileId } = this.getCtx(req);

    return this.postsService.findByProfile(profileId, {
      profileId: viewerProfileId,
    });
  }

  @ApiOperation({ summary: 'Get post by id' })
  @ApiParam({ name: 'id', type: String })
  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    const { profileId } = this.getCtx(req);

    return this.postsService.findOne(id, { profileId });
  }

  @ApiOperation({ summary: 'Update post' })
  @ApiParam({ name: 'id', type: String })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @Req() req: RequestWithUser
  ) {
    const ctx = this.getCtx(req);
    return this.postsService.update(id, dto, ctx);
  }

  @ApiOperation({ summary: 'Delete post' })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);

    return this.postsService.remove(id, { profileId: ctx.profileId });
  }

  @ApiOperation({ summary: 'Archive post' })
  @ApiParam({ name: 'id', type: String })
  @Post(':id/archive')
  archive(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.postsService.setArchived(id, true, ctx);
  }

  @ApiOperation({ summary: 'Unarchive post' })
  @ApiParam({ name: 'id', type: String })
  @Post(':id/unarchive')
  unarchive(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.postsService.setArchived(id, false, ctx);
  }

  @ApiOperation({ summary: 'Like post' })
  @ApiParam({ name: 'id', type: String })
  @Post(':id/like')
  likePost(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.postsService.likePost(id, ctx);
  }

  @ApiOperation({ summary: 'Unlike post' })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id/like')
  unlikePost(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.postsService.unlikePost(id, ctx);
  }
}
