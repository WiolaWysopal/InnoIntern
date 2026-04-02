import {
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
import {
  ApiHeader,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @ApiOperation({ summary: 'Healthcheck' })
  @Get('health')
  health() {
    return this.postsService.health();
  }

  // --- TEMP CONTEXT ---
  // Na czas braku auth bierzemy userId/profileId z headerów.
  // Po wdrożeniu AccessGuard: usuń te headery i bierz z req.user.
  private getCtx(headers: Record<string, string | undefined>) {
    const userId = headers['x-user-id'];
    const profileId = headers['x-profile-id'];

    // Minimum sensownej walidacji w kontrolerze
    // (docelowo i tak przyjdzie z auth/guard)
    if (!userId || !profileId) {
      // rzucamy błąd 400 bez dodatkowych importów:
      // (Nest i tak pokaże czytelny komunikat)
      throw new Error('Missing x-user-id or x-profile-id header');
    }

    return { userId, profileId };
  }

  @ApiOperation({ summary: 'Create post' })
  @ApiHeader({
    name: 'x-user-id',
    required: true,
    description: 'TEMP: user id (uuid)',
  })
  @ApiHeader({
    name: 'x-profile-id',
    required: true,
    description: 'TEMP: profile id (uuid)',
  })
  @Post()
  create(
    @Body() dto: CreatePostDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    const ctx = this.getCtx(headers);
    return this.postsService.create(dto, ctx);
  }

  @ApiOperation({ summary: 'Get posts list' })
  @ApiHeader({
    name: 'x-profile-id',
    required: true,
    description: 'TEMP: profile id (uuid)',
  })
  @ApiQuery({ name: 'includeArchived', required: false, type: Boolean })
  @Get()
  findAll(
    @Headers() headers: Record<string, string | undefined>,
    @Query('includeArchived') includeArchived?: string
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId) throw new Error('Missing x-profile-id header');

    return this.postsService.findAll(
      { profileId },
      { includeArchived: includeArchived === 'true' }
    );
  }

  @ApiOperation({ summary: 'Get post by id' })
  @ApiHeader({
    name: 'x-profile-id',
    required: true,
    description: 'TEMP: profile id (uuid)',
  })
  @ApiParam({ name: 'id', type: String })
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId) throw new Error('Missing x-profile-id header');

    return this.postsService.findOne(id, { profileId });
  }

  @ApiOperation({ summary: 'Update post' })
  @ApiHeader({
    name: 'x-user-id',
    required: true,
    description: 'TEMP: user id (uuid)',
  })
  @ApiHeader({
    name: 'x-profile-id',
    required: true,
    description: 'TEMP: profile id (uuid)',
  })
  @ApiParam({ name: 'id', type: String })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    const ctx = this.getCtx(headers);
    return this.postsService.update(id, dto, ctx);
  }

  @ApiOperation({ summary: 'Delete post' })
  @ApiHeader({
    name: 'x-profile-id',
    required: true,
    description: 'TEMP: profile id (uuid)',
  })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId) throw new Error('Missing x-profile-id header');

    return this.postsService.remove(id, { profileId });
  }
}
