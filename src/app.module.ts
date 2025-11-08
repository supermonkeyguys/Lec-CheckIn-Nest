import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CheckInModule } from './checkIn/checkIn.module';
import { RankingModule } from './ranking/ranking.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { WeeklySummaryModule } from './weekly-summary/weekly-summary.module';
import { PointsModule } from './points/points.module';
import { WebrtcModule } from './webrtc/webrtc.module';
import { DrawCardModule } from './draw-card/draw-card.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    UserModule,
    AuthModule,
    CheckInModule,
    MongooseModule.forRoot(`mongodb://${process.env.MONGO_HOST}:${process.env.MONGO_PORT}/${process.env.MONGO_DATABASE}`),
    RankingModule,
    EventEmitterModule.forRoot(),
    WeeklySummaryModule,
    PointsModule,
    WebrtcModule,
    DrawCardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
