import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WeeklySummary, WeeklySummarySchema } from './schemas/weekly-summary.schema';
import { CheckIn, CheckInSchema } from 'src/checkIn/schemas/checkIn.schema';
import { User, UserSchema } from 'src/user/schemas/User.schema';
import { WeeklySummaryService } from './weekly-summary.service';
import { WeeklySummaryTask } from './weekly-summary.task';
import { WeeklySummaryController } from './weekly-summary.controller';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: WeeklySummary.name, schema: WeeklySummarySchema },
            { name: CheckIn.name, schema: CheckInSchema },
            { name: User.name , schema: UserSchema }
        ])
    ],
    providers: [WeeklySummaryService, WeeklySummaryTask],
    exports: [WeeklySummaryService],
    controllers: [WeeklySummaryController] 
})
export class WeeklySummaryModule { }
