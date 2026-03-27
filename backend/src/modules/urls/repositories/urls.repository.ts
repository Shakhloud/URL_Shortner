import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Url } from '../entities/url.entity';

export interface CreateUrlData {
  shortCode: string;
  originalUrl: string;
  title?: string;
  expiresAt?: Date;
  userId?: number;
}

@Injectable()
export class UrlsRepository {
  constructor(
    @InjectRepository(Url)
    private readonly repository: Repository<Url>,
  ) {}

  async createUrl(data: CreateUrlData): Promise<Url> {
    const url = this.repository.create(data);
    return this.repository.save(url);
  }

  async findById(id: number): Promise<Url | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByShortCode(shortCode: string): Promise<Url | null> {
    return this.repository.findOne({ where: { shortCode } });
  }

  async findByUser(userId: number): Promise<Url[]> {
    return this.repository.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async incrementClickCount(shortCode: string): Promise<void> {
    await this.repository.increment({ shortCode }, 'clickCount', 1);
  }

  async deleteUrl(id: number): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  async findAll(): Promise<Url[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }
}
