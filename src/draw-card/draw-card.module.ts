import { Module } from '@nestjs/common';
import { DrawCardService } from './draw-card.service';
import { DrawCardController } from './draw-card.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Card, CardSchema } from './schemas/card.schema';
import { UserModule } from 'src/user/user.module';
import { CheckInModule } from 'src/checkIn/checkIn.module';
import { PointsModule } from 'src/points/points.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Card.name, schema: CardSchema }
    ]),
    UserModule,
    CheckInModule,
    PointsModule,
  ],
  providers: [DrawCardService],
  controllers: [DrawCardController]
})
export class DrawCardModule { }
