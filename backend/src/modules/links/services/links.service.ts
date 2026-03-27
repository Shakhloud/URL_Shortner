import { Injectable, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Link } from '../entities/link.entity';
import { LinkStats } from '../entities/link-stats.entity';
import { LinksRepository } from '../repositories/links.repository';
import { LinkStatsRepository } from '../repositories/link-stats.repository';
import { RedisService } from './redis.service';
import { CreateLinkDto } from '../dto/create-link.dto';
import { PaginatedResponse } from '../dto/pagination.dto';

@Injectable()
export class LinksService {
  constructor(
    private readonly linksRepository: LinksRepository,
    private readonly linkStatsRepository: LinkStatsRepository,
    private readonly redisService: RedisService,
  ) {}

  async createLink(createLinkDto: CreateLinkDto, userId?: number): Promise<Link> {
    // Check if customAlias already exists
    if (createLinkDto.customAlias) {
      const existingByAlias = await this.linksRepository.findByCustomAlias(createLinkDto.customAlias);
      if (existingByAlias) {
        throw new BadRequestException('Custom alias already exists');
      }
    }

    // Generate short code (6-8 alphanumeric characters)
    const shortCode = createLinkDto.shortCode || this.generateShortCode();
    
    // Check if shortCode already exists
    const existingByShortCode = await this.linksRepository.findByShortCode(shortCode);
    if (existingByShortCode) {
      // If auto-generated code exists, try again (max 5 attempts)
      let attempts = 0;
      let newShortCode = shortCode;
      while (attempts < 5) {
        newShortCode = this.generateShortCode();
        const existing = await this.linksRepository.findByShortCode(newShortCode);
        if (!existing) {
          break;
        }
        attempts++;
      }
      if (attempts >= 5) {
        throw new BadRequestException('Unable to generate unique short code');
      }
      const finalShortCode = createLinkDto.shortCode || newShortCode;
      
      const link = await this.linksRepository.createLink({
        longUrl: createLinkDto.longUrl,
        shortCode: finalShortCode,
        customAlias: createLinkDto.customAlias || null,
        userId: userId || null,
      });

      // Cache in Redis with 24-hour TTL
      await this.redisService.set(`link:${finalShortCode}`, link.longUrl);

      return link;
    }

    const link = await this.linksRepository.createLink({
      longUrl: createLinkDto.longUrl,
      shortCode,
      customAlias: createLinkDto.customAlias || null,
      userId: userId || null,
    });

    // Cache in Redis with 24-hour TTL
    await this.redisService.set(`link:${shortCode}`, link.longUrl);

    return link;
  }

  async getLinkById(id: number): Promise<Link | null> {
    return this.linksRepository.findById(id);
  }

  /**
   * Get link by short code with Redis caching
   */
  async getLinkByShortCode(shortCode: string): Promise<Link | null> {
    // Check Redis cache first
    const cachedLongUrl = await this.redisService.get(`link:${shortCode}`);
    
    const link = await this.linksRepository.findByShortCode(shortCode);
    
    if (link) {
      // Add to Redis cache with 24-hour TTL
      await this.redisService.set(`link:${shortCode}`, link.longUrl);
    }
    
    return link;
  }

  async getLinksByUser(
    userId: number, 
    page: number = 1, 
    limit: number = 10
  ): Promise<PaginatedResponse<Link>> {
    const [links, total] = await this.linksRepository.findByUser(userId, { page, limit });
    return new PaginatedResponse(links, total, page, limit);
  }

  async getAllLinks(
    page: number = 1, 
    limit: number = 10
  ): Promise<PaginatedResponse<Link>> {
    const [links, total] = await this.linksRepository.findAllPaginated({ page, limit });
    return new PaginatedResponse(links, total, page, limit);
  }

  /**
   * Get detailed statistics for a specific link
   */
  async getLinkStats(linkId: number): Promise<{
    link: Link;
    stats: LinkStats[];
    totalClicks: number;
  } | null> {
    const link = await this.linksRepository.findById(linkId);
    if (!link) {
      return null;
    }

    const stats = await this.linkStatsRepository.findByLinkId(linkId);

    return {
      link,
      stats,
      totalClicks: link.clicks,
    };
  }

  async trackClick(linkId: number, ipAddress?: string): Promise<void> {
    // Increment click count in links table
    await this.linksRepository.incrementClicks(linkId);

    // Get link to get userId
    const link = await this.linksRepository.findById(linkId);
    
    // Record detailed stats
    await this.linkStatsRepository.createStat({
      linkId,
      userId: link?.userId || null,
      ipAddress: ipAddress || null,
    });
  }

  async deleteLink(id: number): Promise<boolean> {
    const link = await this.linksRepository.findById(id);
    if (link) {
      // Remove from cache
      await this.redisService.del(`link:${link.shortCode}`);
    }
    return this.linksRepository.deleteLink(id);
  }

  /**
   * Generates a random short code (6-8 alphanumeric characters)
   */
  private generateShortCode(): string {
    const uuid = uuidv4().replace(/-/g, '');
    const length = 6 + Math.floor(Math.random() * 3);
    return uuid.substring(0, length);
  }
}
