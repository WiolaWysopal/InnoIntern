import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

type CoreUser = { userId: string; profileId: string };
type RequestWithUser = Request & { user?: CoreUser };

@ApiBearerAuth('access-token')
@UseGuards(AccessTokenGuard)
@ApiTags('comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @ApiOperation({ summary: 'Healthcheck' })
  @Get('health')
  health() {
    return this.commentsService.health();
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

  @ApiOperation({ summary: 'Create comment' })
  @Post()
  create(@Body() dto: CreateCommentDto, @Req() req: RequestWithUser) {
    return this.commentsService.create(dto, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Get comments list' })
  @ApiQuery({ name: 'postId', required: false, type: String })
  @ApiQuery({
    name: 'parentCommentId',
    required: false,
    type: String,
    description: 'Use "null" to fetch root comments',
  })
  @Get()
  findAll(
    @Req() req: RequestWithUser,
    @Query('postId') postId?: string,
    @Query('parentCommentId') parentCommentId?: string
  ) {
    const { profileId } = this.getCtx(req);

    const normalizedParent =
      parentCommentId === undefined
        ? undefined
        : parentCommentId === 'null'
        ? null
        : parentCommentId;

    return this.commentsService.findAll(
      { profileId },
      { postId, parentCommentId: normalizedParent }
    );
  }

  @ApiOperation({ summary: 'Get comment by id' })
  @ApiParam({ name: 'id', type: String })
  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    const { profileId } = this.getCtx(req);
    return this.commentsService.findOne(id, { profileId });
  }

  @ApiOperation({ summary: 'Update comment' })
  @ApiParam({ name: 'id', type: String })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCommentDto,
    @Req() req: RequestWithUser
  ) {
    return this.commentsService.update(id, dto, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Delete comment' })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.commentsService.remove(id, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Like comment' })
  @ApiParam({ name: 'id', type: String })
  @Post(':id/like')
  likeComment(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.commentsService.likeComment(id, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Unlike comment' })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id/like')
  unlikeComment(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.commentsService.unlikeComment(id, this.getCtx(req));
  }
}
