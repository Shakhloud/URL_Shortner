import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Url } from './entities/url.entity';
import { UrlsController } from './controllers/urls.controller';
import { UrlsService } from './services/urls.service';
import { UrlsRepository } from './repositories/urls.repository';
import { RedisService } from './services/redis.service';

@Module({
  imports: [TypeOrmModule.forFeature([Url])],
  controllers: [UrlsController],
  providers: [UrlsService, UrlsRepository, RedisService],
  exports: [UrlsService, RedisService],
})
export class UrlsModule {}
