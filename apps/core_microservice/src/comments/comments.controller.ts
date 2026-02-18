import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiHeader, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@ApiTags('comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('health')
  health() {
    return this.commentsService.health();
  }

  private getCtx(headers: Record<string, string | undefined>) {
    const userId = headers['x-user-id'];
    const profileId = headers['x-profile-id'];
    if (!userId || !profileId) {
      throw new BadRequestException('Missing x-user-id or x-profile-id header');
    }
    return { userId, profileId };
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @Post()
  create(
    @Body() dto: CreateCommentDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.commentsService.create(dto, this.getCtx(headers));
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiQuery({ name: 'postId', required: false, type: String })
  @ApiQuery({
    name: 'parentCommentId',
    required: false,
    type: String,
    description: 'Use "null" to fetch root comments',
  })
  @Get()
  findAll(
    @Headers() headers: Record<string, string | undefined>,
    @Query('postId') postId?: string,
    @Query('parentCommentId') parentCommentId?: string
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId)
      throw new BadRequestException('Missing x-profile-id header');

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

  @ApiParam({ name: 'id', type: String })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.commentsService.findOne(id);
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id', type: String })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCommentDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.commentsService.update(id, dto, this.getCtx(headers));
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.commentsService.remove(id, this.getCtx(headers));
  }
}
