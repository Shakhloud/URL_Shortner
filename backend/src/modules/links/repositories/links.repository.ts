import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Link } from '../entities/link.entity';

export interface CreateLinkData {
  longUrl: string;
  shortCode: string;
  customAlias?: string | null;
  userId?: number | null;
}

export interface PaginationOptions {
  page: number;
  limit: number;
}

@Injectable()
export class LinksRepository {
  constructor(
    @InjectRepository(Link)
    private readonly repository: Repository<Link>,
  ) {}

  async createLink(data: CreateLinkData): Promise<Link> {
    const link = this.repository.create({
      longUrl: data.longUrl,
      shortCode: data.shortCode,
      customAlias: data.customAlias || null,
      userId: data.userId || null,
      clicks: 0,
    });
    return this.repository.save(link);
  }

  async findById(id: number): Promise<Link | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByShortCode(shortCode: string): Promise<Link | null> {
    return this.repository.findOne({ where: { shortCode } });
  }

  async findByCustomAlias(customAlias: string): Promise<Link | null> {
    return this.repository.findOne({ where: { customAlias } });
  }

  async findByUser(userId: number, options?: PaginationOptions): Promise<[Link[], number]> {
    const { page = 1, limit = 10 } = options || {};
    const skip = (page - 1) * limit;

    return this.repository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
  }

  async findAllPaginated(options?: PaginationOptions): Promise<[Link[], number]> {
    const { page = 1, limit = 10 } = options || {};
    const skip = (page - 1) * limit;

    return this.repository.findAndCount({
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
  }

  async incrementClicks(id: number): Promise<void> {
    await this.repository.increment({ id }, 'clicks', 1);
  }

  async deleteLink(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async getTotalClicks(userId?: number): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('link')
      .select('SUM(link.clicks)', 'total')
      .where(userId ? 'link.userId = :userId' : '1=1', { userId })
      .getRawOne();
    return parseInt(result?.total || '0', 10);
  }
}
