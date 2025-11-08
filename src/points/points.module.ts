import { Module } from '@nestjs/common';
import { PointsService } from './points.service';
import { MongooseModule } from '@nestjs/mongoose';
import { PointAccount, PointAccountSchema } from './schemas/point-account.schema';
import { PointsController } from './points.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PointAccount.name, schema: PointAccountSchema }
    ])
  ],
  providers: [PointsService],
  exports: [PointsService],
  controllers: [PointsController]
})
export class PointsModule { }
