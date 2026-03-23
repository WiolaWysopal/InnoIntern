import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { AssetsService } from './assets.service';
import { multerAssetsConfig } from './helpers/multer.config';

type CoreUser = { userId: string; profileId: string };
type RequestWithUser = Request & { user?: CoreUser };

@ApiBearerAuth('access-token')
@UseGuards(AccessTokenGuard)
@ApiTags('assets')
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  private getCtx(req: RequestWithUser) {
    const user = req.user;

    if (!user?.userId || !user?.profileId) {
      throw new BadRequestException('Missing authenticated user context');
    }

    return {
      userId: user.userId,
      profileId: user.profileId,
    };
  }

  @ApiOperation({ summary: 'Upload images/videos' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
      required: ['files'],
    },
  })
  @Post('upload')
  @UseInterceptors(FilesInterceptor('files', 10, multerAssetsConfig))
  async upload(
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: RequestWithUser
  ) {
    const ctx = this.getCtx(req);

    if (!files?.length) {
      throw new BadRequestException('No files uploaded');
    }

    const items = await this.assetsService.uploadMany(files, ctx);

    return {
      items,
      total: items.length,
    };
  }

  @ApiOperation({ summary: 'Get my assets' })
  @Get()
  findMine(@Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.assetsService.findMine({ userId: ctx.userId });
  }

  @ApiOperation({ summary: 'Get asset by id' })
  @ApiParam({ name: 'id', type: String })
  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.assetsService.findOne(id, { userId: ctx.userId });
  }

  @ApiOperation({ summary: 'Delete asset' })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    const ctx = this.getCtx(req);
    return this.assetsService.remove(id, { userId: ctx.userId });
  }
}
