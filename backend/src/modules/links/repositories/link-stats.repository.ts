import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LinkStats } from '../entities/link-stats.entity';

export interface CreateStatData {
  linkId: number;
  userId?: number | null;
  ipAddress?: string | null;
}

@Injectable()
export class LinkStatsRepository {
  constructor(
    @InjectRepository(LinkStats)
    private readonly repository: Repository<LinkStats>,
  ) {}

  async createStat(data: CreateStatData): Promise<LinkStats> {
    const stat = this.repository.create({
      linkId: data.linkId,
      userId: data.userId || null,
      ipAddress: data.ipAddress || null,
      clickedAt: new Date(),
    });
    return this.repository.save(stat);
  }

  async findByLinkId(linkId: number): Promise<LinkStats[]> {
    return this.repository.find({
      where: { linkId },
      order: { clickedAt: 'DESC' },
    });
  }

  async findByUserId(userId: number): Promise<LinkStats[]> {
    return this.repository.find({
      where: { userId },
      order: { clickedAt: 'DESC' },
    });
  }

  async countByLinkId(linkId: number): Promise<number> {
    return this.repository.count({ where: { linkId } });
  }
}
