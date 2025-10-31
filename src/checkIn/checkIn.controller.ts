import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { SubmitCheckInDto } from './dto/submitCheckIn.dto';
import { CheckIn, CheckInDocument } from './schemas/checkIn.schema';
import { CheckInService } from './checkIn.service';
import type { getCheckInStat } from './dto/getCheckInStat';
import type { CheckInQueryDto } from './dto/checkInQuery.dto';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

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
        @Body() params: any

    ) {
        const userId = user.sub.toString()
        const startTime = params.startTime
        return await this.checkInService.startCheckIn(userId,new Date(startTime))
    }

    @Post('endCheckIn') 
    async endCheckIn(
        @CurrentUser() user: any,
        @Body() params: any
    ) {
        const userId = user.sub.toString()
        const endTime = params.endTime
        return await this.checkInService.endCheckIn(userId,new Date(endTime))
    }
}
