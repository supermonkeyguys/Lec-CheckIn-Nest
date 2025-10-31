import { Module } from '@nestjs/common';
import { PointsService } from './points.service';
import { MongooseModule } from '@nestjs/mongoose';
import { PointAccount, PointAccountSchema } from './schemas/point-account.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PointAccount.name, schema: PointAccountSchema }
    ])
  ],
  providers: [PointsService],
  exports: [PointsService]
})
export class PointsModule { }
