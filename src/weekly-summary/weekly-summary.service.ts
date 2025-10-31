import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { WeeklySummary } from './schemas/weekly-summary.schema';
import { Model } from 'mongoose';
import { CheckIn, CheckInStatus } from 'src/checkIn/schemas/checkIn.schema';
import { User } from 'src/user/schemas/User.schema';
import { endOfWeek, startOfWeek, subWeeks } from 'date-fns';

@Injectable()
export class WeeklySummaryService {
    private readonly logger = new Logger(WeeklySummaryService.name)

    constructor(
        @InjectModel(WeeklySummary.name)
        private readonly summaryModel: Model<WeeklySummary>,
        @InjectModel(CheckIn.name)
        private readonly checkInModel: Model<CheckIn>,
        @InjectModel(User.name)
        private readonly userModel: Model<User>
    ) { }

    async getWeeklySummaries() {
        const now = new Date()
        const weekStart = startOfWeek(subWeeks(now, 1), { weekStartsOn: 1 })
        const weekEnd = endOfWeek(subWeeks(now, 1), { weekStartsOn: 1 })

        this.logger.log(`开始生成 ${weekStart.toISOString()} ~  ${weekEnd.toISOString()} 的周结算数据`)

        const results = await this.checkInModel.aggregate([
            {
                $match: {
                    checkInDate: { $gte: weekStart, $lt: weekEnd },
                    status: CheckInStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: {
                        userId: '$userId', day: { $dateToString: { format: "%Y-%m-%d", date: '$checkInDate' } }
                    },
                    dailyHours: { $sum: { $divide: ['$duration', 3600000] } }
                }
            },
            {
                $group: {
                    _id: '$_id.userId',
                    totalHours: { $sum: '$dailyHours' },
                    totalDays: { $sum: 1 },
                    dailyTotalHours: {
                        $push: { k: '$_id.key', v: '$dailyHours' }
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    totalHours: 1,
                    totalDays: 1,
                    dailyTotalHours: { $arrayToObject: '$dailyTotals' },
                }
            }
        ])
        

        for (const r of results) {
            const summary = await this.summaryModel.findOneAndUpdate(
                { userId: r._id, weekStart },
                {
                    $set: {
                        weekEnd,
                        totalHours: r.totalHours,
                        totalDays: r.totalDays,
                        dailyTotals: r.dailyTotals
                    }
                },
                { upsert: true, new: true }
            );

            await this.userModel.updateOne(
                { _id: r._id },
                {
                    $set: { 
                        lastWeeklySummaryId:summary._id,
                        lastSettledAt: new Date()
                    }
                }
            )
        }

        this.logger.log('周结算完成')
    }

}
