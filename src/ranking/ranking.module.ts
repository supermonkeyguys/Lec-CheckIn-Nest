import { Module } from '@nestjs/common';
import { RankingService } from './ranking.service';
import { RankingGateway } from './ranking.gateway';
import { CheckInModule } from 'src/checkIn/checkIn.module';
import { UserModule } from 'src/user/user.module';
import { CacheModule } from '@nestjs/cache-manager';
import { RankingListener } from './ranking.listener';
import { RankingController } from './ranking.controller';
import { PointsModule } from 'src/points/points.module';

@Module({
  imports: [CheckInModule, UserModule, CacheModule.register(),PointsModule],
  providers: [RankingService, RankingGateway, RankingListener],
  controllers: [RankingController],
})
export class RankingModule { }
