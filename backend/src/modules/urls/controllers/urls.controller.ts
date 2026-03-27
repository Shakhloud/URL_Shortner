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
} from '@nestjs/common';
import { Response } from 'express';
import { UrlsService } from '../services/urls.service';
import { CreateUrlDto } from '../dto/create-url.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller()
export class UrlsController {
  constructor(private readonly urlsService: UrlsService) {}

  @Post('api/urls')
  @UseGuards(JwtAuthGuard)
  async createUrl(@Body() createUrlDto: CreateUrlDto, @Request() req: any) {
    const url = await this.urlsService.create(createUrlDto, req.user?.id);
    return {
      id: url.id,
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      shortUrl: `${process.env.BASE_URL || 'http://localhost:4000'}/${url.shortCode}`,
      title: url.title,
      clickCount: url.clickCount,
      createdAt: url.createdAt,
    };
  }

  @Get('api/urls')
  @UseGuards(JwtAuthGuard)
  async getUserUrls(@Request() req: any) {
    const urls = await this.urlsService.findByUser(req.user.id);
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
    return urls.map((url) => ({
      id: url.id,
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      title: url.title,
      clickCount: url.clickCount,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
    }));
  }

  @Get('api/urls/:id')
  @UseGuards(JwtAuthGuard)
  async getUrl(@Param('id') id: string) {
    const url = await this.urlsService.findById(parseInt(id, 10));
    if (!url) {
      throw new NotFoundException('URL not found');
    }
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
    return {
      id: url.id,
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      shortUrl: `${baseUrl}/${url.shortCode}`,
      title: url.title,
      clickCount: url.clickCount,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
    };
  }

  @Delete('api/urls/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  async deleteUrl(@Param('id') id: string) {
    await this.urlsService.delete(parseInt(id, 10));
  }

  @Get(':shortCode')
  async redirect(@Param('shortCode') shortCode: string, @Res() res: Response) {
    const originalUrl = await this.urlsService.getOriginalUrl(shortCode);

    if (!originalUrl) {
      throw new NotFoundException('URL not found or expired');
    }

    await this.urlsService.incrementClickCount(shortCode);

    return res.redirect(originalUrl);
  }
}
