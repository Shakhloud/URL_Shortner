import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Res,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Ip,
} from '@nestjs/common';
import { Response } from 'express';
import { LinksService } from '../services/links.service';
import { CreateLinkDto } from '../dto/create-link.dto';
import { PaginationDto } from '../dto/pagination.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('api/links')
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createLink(@Body() createLinkDto: CreateLinkDto, @Request() req: any) {
    const link = await this.linksService.createLink(createLinkDto, req.user?.id);
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
    return {
      id: link.id,
      shortCode: link.shortCode,
      customAlias: link.customAlias,
      longUrl: link.longUrl,
      shortUrl: `${baseUrl}/${link.shortCode}`,
      clicks: link.clicks,
      createdAt: link.createdAt,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyLinks(
    @Request() req: any,
    @Query() paginationDto: PaginationDto,
  ) {
    const page = paginationDto.page || 1;
    const limit = paginationDto.limit || 10;
    
    const result = await this.linksService.getLinksByUser(req.user.id, page, limit);
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';

    return {
      links: result.data.map((link) => ({
        id: link.id,
        shortCode: link.shortCode,
        customAlias: link.customAlias,
        longUrl: link.longUrl,
        shortUrl: `${baseUrl}/${link.shortCode}`,
        clicks: link.clicks,
        createdAt: link.createdAt,
      })),
      pagination: result.meta,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getUserLinks(
    @Request() req: any,
    @Query() paginationDto: PaginationDto,
  ) {
    const page = paginationDto.page || 1;
    const limit = paginationDto.limit || 10;
    
    const result = await this.linksService.getLinksByUser(req.user.id, page, limit);
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';

    return {
      links: result.data.map((link) => ({
        id: link.id,
        shortCode: link.shortCode,
        customAlias: link.customAlias,
        longUrl: link.longUrl,
        shortUrl: `${baseUrl}/${link.shortCode}`,
        clicks: link.clicks,
        createdAt: link.createdAt,
      })),
      pagination: result.meta,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getLink(@Param('id') id: string) {
    const link = await this.linksService.getLinkById(parseInt(id, 10));
    if (!link) {
      throw new NotFoundException('Link not found');
    }
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
    return {
      id: link.id,
      shortCode: link.shortCode,
      customAlias: link.customAlias,
      longUrl: link.longUrl,
      shortUrl: `${baseUrl}/${link.shortCode}`,
      clicks: link.clicks,
      createdAt: link.createdAt,
    };
  }

  @Get(':id/stats')
  @UseGuards(JwtAuthGuard)
  async getLinkStats(@Param('id') id: string) {
    const result = await this.linksService.getLinkStats(parseInt(id, 10));
    if (!result) {
      throw new NotFoundException('Link not found');
    }

    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';

    return {
      link: {
        id: result.link.id,
        shortCode: result.link.shortCode,
        customAlias: result.link.customAlias,
        longUrl: result.link.longUrl,
        shortUrl: `${baseUrl}/${result.link.shortCode}`,
        createdAt: result.link.createdAt,
      },
      totalClicks: result.totalClicks,
      recentClicks: result.stats.map((stat) => ({
        id: stat.id,
        clickedAt: stat.clickedAt,
        ipAddress: stat.ipAddress,
      })),
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  async deleteLink(@Param('id') id: string) {
    await this.linksService.deleteLink(parseInt(id, 10));
  }
}

@Controller()
export class RedirectController {
  constructor(private readonly linksService: LinksService) {}

  @Get(':shortCode')
  async redirect(
    @Param('shortCode') shortCode: string,
    @Res() res: Response,
    @Ip() ipAddress: string,
  ) {
    const link = await this.linksService.getLinkByShortCode(shortCode);

    if (!link) {
      throw new NotFoundException('Link not found or has expired');
    }

    await this.linksService.trackClick(link.id, ipAddress);

    return res.redirect(link.longUrl);
  }
}
