import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CheckIn, CheckInDocument, CheckInStatus } from './schemas/checkIn.schema';
import { Model, Types } from 'mongoose';
import { getCheckInStat } from './dto/getCheckInStat';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CheckInQueryDto } from './dto/checkInQuery.dto';
import { PointsService } from 'src/points/points.service';
import { User, UserDocument } from 'src/user/schemas/User.schema';

@Injectable()
export class CheckInService {
    constructor(
        @InjectModel(CheckIn.name) private checkInModel: Model<CheckInDocument>,
        @InjectModel(User.name) private userModel: Model<UserDocument>,
        @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
        private pointsService: PointsService
    ) { }

    async startCheckIn(userId: string): Promise<any> {
        const startTime = new Date()
        const result = await this.userModel.findOneAndUpdate(
            {
                _id: userId,
            },
            {
                $set: {
                    currentCheckInState: {
                        startTime: startTime,
                        isCheckIn: true
                    }
                }
            },
            {
                new: true,
                upsert: false,
            }
        )

        console.log(`userId: ${userId} endTime: ${startTime}`)

        if (!result) {
            return {
                message: '未找到用户',
                ok: false,
            }
        }

        return {
            message: '成功上卡',
            ok: true,
        }
    }

    async endCheckIn(userId: string): Promise<any> {
        const user = await this.userModel.findOne({ _id: userId })
        const { isCheckIn, startTime } = user?.currentCheckInState || {}
        const endTime = new Date()

        console.log(`userId: ${userId} endTime: ${endTime}`)

        if (!isCheckIn || !startTime) {
            return {
                message: '服务出错!!!',
                ok: false,
            }
        }

        const duration = endTime.getTime() - startTime!.getTime()

        if (duration > 5 * 60 * 60 * 1000 || duration < 0) {
            await this.userModel.findOneAndUpdate(
                { _id: userId },
                {
                    $set: {
                        currentCheckInState: {
                            startTime: null,
                            isCheckIn: false,
                        }
                    }
                }
            )

            return {
                message: '打卡时间超出5h了哦~',
                ok: false
            }
        }

        const rewardPoints = Math.floor(duration / 60000)
        const newCheckIn = new this.checkInModel({
            userId: userId,
            checkInDate: endTime,
            startTime,
            endTime,
            duration,
            rewardPoints,
            status: CheckInStatus.COMPLETED
        })
        await newCheckIn.save()

        await this.userModel.findOneAndUpdate(
            { _id: userId },
            {
                $set: {
                    currentCheckInState: {
                        startTime: null,
                        isCheckIn: false,
                    }
                }
            }
        )

        await this.pointsService.addPoints(userId, rewardPoints, false)

        this.eventEmitter.emit("checkIn.created", { userId })

        return {
            message: '打卡成功',
            ok: true,
        }
    }

    async addCheckInRecord(duration: number, userId: string, rewardPoints: number) {
        const time = new Date()
        const newCheckIn = new this.checkInModel({
            userId: userId,
            checkInDate: time,
            startTime: time,
            endTime: time,
            duration,
            rewardPoints,
            status: CheckInStatus.COMPLETED
        })
        await newCheckIn.save()

        return {
            message: `获得${duration / 60000}分钟打卡时长`,
            ok: true,
        }
    }


    async getUserCheckInRecord(
        dto: getCheckInStat,
        userId: string
    ): Promise<{
        total: number;
        list: CheckIn[];
    }> {
        const {
            startDate,
            endDate,
            page,
            pageSize,
            sortBy = 'checkInDate',
            sortOrder = 'desc'
        } = dto
        const sort: any = {}
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const total = await this.checkInModel.countDocuments({
            userId: userId,
            checkInDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
        })
        const list = await this.checkInModel.find({
            userId: userId,
            checkInDate: { $gte: new Date(startDate), $lte: new Date(endDate) },
        })
            .sort(sort)
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .exec()

        return { total, list }
    }

    async getUserAllCheckInRecords(
        checkInQueryDto: CheckInQueryDto,
        userId: string
    ): Promise<{
        total: number;
        list: CheckIn[];
    }> {
        const {
            page,
            pageSize,
            sortBy = 'checkInDate',
            sortOrder = 'desc'
        } = checkInQueryDto

        const sort: any = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const total = await this.checkInModel
            .countDocuments({ userId })


        const list = await this.checkInModel
            .find({ userId })
            .sort(sort)
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .exec()

        return { total, list }
    }


    async getUserCheckInStats(userId: Types.ObjectId): Promise<{
        weekHours: number;
        consecutiveDays: number;
        totalPoints: number;
        totalHours: string;
    }> {
        const consecutiveDays = await this.calculateConsecutiveDays(userId)

        const totalPoints = await this.calculateTotalPoints(userId)

        const totalHours = await this.calculateTotalHours(userId)

        const weekHours = await this.sumUserDuration(userId, 'week')

        return { weekHours, consecutiveDays, totalPoints, totalHours }
    }

    private async calculateConsecutiveDays(userId: Types.ObjectId): Promise<number> {
        const records = await this.checkInModel
            .find({ userId }, 'checkInDate ')
            .sort({ checkInDate: 1 })
            .exec()

        if (records.length === 0) return 0;

        const dates = records.map(record => {
            const date = new Date(record.checkInDate)
            return new Date(date.getFullYear(), date.getMonth(), date.getDate())
        })

        let maxStreak = 1
        let currentStreak = 1
        for (let i = 1; i < dates.length; i++) {
            const prevDate = new Date(dates[i - 1])
            prevDate.setDate(prevDate.getDate() + 1)
            if (dates[i].getTime() === prevDate.getTime()) {
                currentStreak++;
                maxStreak = Math.max(maxStreak, currentStreak)
            } else {
                currentStreak = 1;
            }

        }

        return maxStreak
    }

    async calculateTotalPoints(userId: Types.ObjectId): Promise<number> {
        const res = await this.checkInModel.aggregate([
            {
                $match: { userId }
            },
            {
                $group: {
                    _id: null,
                    totalPoints: { $sum: '$rewardPoints' }
                }
            }
        ])

        const totalPoints = res.length > 0 ? res[0].totalPoints : 0

        return totalPoints
    }

    private async calculateTotalHours(userId: Types.ObjectId): Promise<string> {
        const res = await this.checkInModel.aggregate([
            {
                $match: { userId }
            },
            {
                $group: {
                    _id: null,
                    totalSeconds: { $sum: '$duration' }
                }
            }
        ])
        const totalMs = res.length > 0 ? res[0].totalSeconds : 0
        const totalHours = (totalMs / 3600000).toFixed(2)

        return totalHours
    }

    async sumUserDuration(
        userId: Types.ObjectId,
        timeRange: "day" | "total" | "week" | "month"
    ): Promise<number> {
        const now = new Date()
        let startDate: Date | null = null
        switch (timeRange) {
            case "day":
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
                startDate.setHours(0, 0, 0, 0)
                break;
            case "week":
                const currentDay = now.getDay() || 7;
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - (currentDay - 1));
                weekStart.setHours(0, 0, 0, 0);
                startDate = weekStart;
                break;
            case "month":
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                startDate.setHours(0, 0, 0, 0);
                break;
            case "total":
                startDate = null;
                break;
        }

        const matchCondition: any = {
            userId: userId.toString(),
            status: CheckInStatus.COMPLETED
        }
        if (startDate) {
            matchCondition.startTime = { $gte: startDate }
        }
        const result = await this.checkInModel.aggregate([
            {
                $match: matchCondition
            },
            {
                $group: { _id: null, total: { $sum: "$duration" } }
            }
        ]).exec()

        const res = result[0]?.total ?? 0;

        return res
    }


    async getWeeklyHeatmap(userId: Types.ObjectId) {
        const now = new Date();
        const today = now.getDay();
        const daysToMonday = today === 0 ? -6 : 1 - today;
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() + daysToMonday);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);

        const records = await this.checkInModel.find({
            userId,
            checkInDate: { $gte: weekStart, $lt: weekEnd },
            status: CheckInStatus.COMPLETED
        }).exec()

        const dailyTotalsMap: Record<string, number> = {}
        const hourlyMatrix: Record<string, number[]> = {}

        for (let i = 1; i <= 7; i++) {
            const d = new Date(weekStart)
            d.setDate(weekStart.getDate() + i)
            const key = d.toISOString().slice(0, 10)
            dailyTotalsMap[key] = 0;
            hourlyMatrix[key] = new Array(24).fill(0)
        }
        for (const record of records) {
            const dateKey = record.checkInDate.toISOString().slice(0, 10);
            dailyTotalsMap[dateKey] = (dailyTotalsMap[dateKey] || 0) + (record.duration);
            const start = new Date(record.startTime);
            const end = new Date(record.endTime);
            let cur = new Date(start);

            while (cur < end) {
                const hour = cur.getHours();
                const nextHour = new Date(cur);
                nextHour.setHours(hour + 1, 0, 0, 0);
                const endOfSegment = nextHour < end ? nextHour : end;
                const seconds = (endOfSegment.getTime() - cur.getTime()) / 1000;
                if (hourlyMatrix[dateKey]) {
                    hourlyMatrix[dateKey][hour] += seconds;
                }
                cur = nextHour;
            }
        }

        const dailyTotals = Object.keys(dailyTotalsMap).map(date => ({
            date,
            totalSeconds: dailyTotalsMap[date],
        }));

        const heatmapPoints = Object.entries(hourlyMatrix).flatMap(([date, hours]) =>
            hours.map((value, hour) => ({ date, hour, value }))
        );

        return {
            dailyTotals,
            hourlyMatrix,
            heatmapPoints
        };
    }

    async getDailyHours(userId: string, date: string) {
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayStart.getDate() + 1);

        const records = await this.checkInModel.find({
            userId: new Types.ObjectId(userId),
            checkInDate: { $gte: dayStart, $lt: dayEnd },
            status: CheckInStatus.COMPLETED
        }).exec();

        const hourlyDistribution = new Array(24).fill(0);

        for (const record of records) {
            const start = new Date(record.startTime);
            const end = new Date(record.endTime);
            let cur = new Date(start);

            while (cur < end) {
                const hour = cur.getHours();
                const nextHour = new Date(cur);
                nextHour.setHours(hour + 1, 0, 0, 0);
                const endOfSegment = nextHour < end ? nextHour : end;
                const seconds = (endOfSegment.getTime() - cur.getTime()) / 1000;
                hourlyDistribution[hour] += seconds;
                cur = nextHour;
            }
        }

        const result = hourlyDistribution.map((value, hour) => ({
            hour,
            value,
        }));

        return {
            date,
            hourlyDistribution,
            result
        };
    }

}
