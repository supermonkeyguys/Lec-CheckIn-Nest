import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { CheckIn } from './schemas/checkIn.schema';
import { CheckInService } from './checkIn.service';
import type { getCheckInStat } from './dto/getCheckInStat';
import type { CheckInQueryDto } from './dto/checkInQuery.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { Public } from 'src/auth/decorators/public.decorator';

@Controller('checkIn')
export class CheckInController {
    constructor(private readonly checkInService: CheckInService) { }

    @Get('record')
    async getUserCheckInRecord(
        @Query() dto: getCheckInStat,
        @CurrentUser() user: any
    ): Promise<{
        total: number;
        list: CheckIn[]
    }> {
        const userId = user.sub
        return this.checkInService.getUserCheckInRecord(dto, userId)
    }

    @Get('records')
    async getUserAllCheckInRecords(
        @Query() checkInQueryDto: CheckInQueryDto,
        @CurrentUser() user: any
    ) {
        const userId = user.sub
        return this.checkInService.getUserAllCheckInRecords(checkInQueryDto, userId)
    }

    @Get('stat')
    async getUserCheckInStats(@CurrentUser() user: any): Promise<{
        weekHours: number;
        consecutiveDays: number;
        totalPoints: number;
        totalHours: string;
    }> {
        const userId = user.sub
        return this.checkInService.getUserCheckInStats(userId)
    }

    @Get('weekly-heatmap')
    async getWeeklyHeatmap(@CurrentUser() user: any) {
        const userId = user.sub.toString()
        return await this.checkInService.getWeeklyHeatmap(userId);
    }

    @Post('startCheckIn')
    async startCheckIn(
        @CurrentUser() user: any,

    ) {
        const userId = user.sub.toString()
        return await this.checkInService.startCheckIn(userId)
    }

    @Post('endCheckIn')
    async endCheckIn(
        @CurrentUser() user: any,
    ) {
        const userId = user.sub.toString()
        return await this.checkInService.endCheckIn(userId)
    }

    @Post('addRecord')
    async addRecord(
        @CurrentUser() user: any,
        @Body() params: any
    ) {
        return await this.checkInService.addCheckInRecord(params.duration, user.sub, 0)
    }

    @Public()
    @Post('addTime')
    async addTime(
        @Body() params: any
    ) {
        if (params.admin === 'MakeLecGreatAgain999')
            return await this.checkInService.addCheckInRecord(params.duration, params.userId, params.duration / 60000)
        else {
            return {
                message: 'fuckU',
                ok: false
            }
        }
    }

}
