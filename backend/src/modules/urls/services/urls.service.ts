import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Url } from '../entities/url.entity';
import { UrlsRepository } from '../repositories/urls.repository';
import { RedisService } from './redis.service';
import { CreateUrlDto } from '../dto/create-url.dto';

@Injectable()
export class UrlsService {
  constructor(
    private readonly urlsRepository: UrlsRepository,
    private readonly redisService: RedisService,
  ) {}

  async create(createUrlDto: CreateUrlDto, userId?: number): Promise<Url> {
    const shortCode = createUrlDto.customCode || this.generateShortCode();
    
    const existing = await this.urlsRepository.findByShortCode(shortCode);
    if (existing) {
      throw new BadRequestException('Short code already exists');
    }

    const url = await this.urlsRepository.createUrl({
      shortCode,
      originalUrl: createUrlDto.originalUrl,
      title: createUrlDto.title,
      expiresAt: createUrlDto.expiresAt ? new Date(createUrlDto.expiresAt) : undefined,
      userId,
    });

    await this.redisService.set(`url:${shortCode}`, url.originalUrl);

    return url;
  }

  async findByShortCode(shortCode: string): Promise<Url | null> {
    return this.urlsRepository.findByShortCode(shortCode);
  }

  async findById(id: number): Promise<Url | null> {
    return this.urlsRepository.findById(id);
  }

  async findByUser(userId: number): Promise<Url[]> {
    return this.urlsRepository.findByUser(userId);
  }

  async incrementClickCount(shortCode: string): Promise<void> {
    await this.urlsRepository.incrementClickCount(shortCode);
    await this.redisService.incr(`clicks:${shortCode}`);
  }

  async delete(id: number): Promise<boolean> {
    const url = await this.urlsRepository.findById(id);
    if (url) {
      await this.redisService.del(`url:${url.shortCode}`);
    }
    return this.urlsRepository.deleteUrl(id);
  }

  async getOriginalUrl(shortCode: string): Promise<string | null> {
    const cached = await this.redisService.get(`url:${shortCode}`);
    if (cached) {
      return cached;
    }

    const url = await this.urlsRepository.findByShortCode(shortCode);
    if (url && url.isActive && (!url.expiresAt || new Date(url.expiresAt) > new Date())) {
      await this.redisService.set(`url:${shortCode}`, url.originalUrl);
      return url.originalUrl;
    }

    return null;
  }

  private generateShortCode(): string {
    return uuidv4().substring(0, 8);
  }
}
