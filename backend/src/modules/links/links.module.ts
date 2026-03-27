import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Link } from './entities/link.entity';
import { LinkStats } from './entities/link-stats.entity';
import { LinksController, RedirectController } from './controllers/links.controller';
import { LinksService } from './services/links.service';
import { LinksRepository } from './repositories/links.repository';
import { LinkStatsRepository } from './repositories/link-stats.repository';
import { RedisService } from './services/redis.service';

@Module({
  imports: [TypeOrmModule.forFeature([Link, LinkStats])],
  controllers: [LinksController, RedirectController],
  providers: [LinksService, LinksRepository, LinkStatsRepository, RedisService],
  exports: [LinksService, RedisService],
})
export class LinksModule {}
