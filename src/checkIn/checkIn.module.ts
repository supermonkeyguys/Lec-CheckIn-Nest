import { forwardRef, Module } from '@nestjs/common';
import { CheckInController } from './checkIn.controller';
import { CheckInService } from './checkIn.service';
import { MongooseModule } from '@nestjs/mongoose';
import { CheckIn, CheckInSchema } from './schemas/checkIn.schema';
import { PointsModule } from 'src/points/points.module';
import { UserModule } from 'src/user/user.module';
import { User, UserSchema } from 'src/user/schemas/User.schema';


@Module({
  imports: [
    MongooseModule.forFeature([{ name: CheckIn.name, schema: CheckInSchema }, { name: User.name, schema: UserSchema }]),
    PointsModule,
    forwardRef(() => UserModule)
  ],
  exports: [CheckInService],
  controllers: [CheckInController],
  providers: [CheckInService]
})
export class CheckInModule { }
