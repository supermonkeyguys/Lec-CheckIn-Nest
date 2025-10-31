import { Controller, Get, Query } from '@nestjs/common';
import { RankingService } from './ranking.service';
import { RankingQueryDto } from './dto/ranking-query.dto';
import { UserService } from 'src/user/user.service';
import { CheckInService } from 'src/checkIn/checkIn.service';

@Controller('ranking')
export class RankingController {
    constructor(
        private readonly rankingService: RankingService,
        private readonly userService: UserService,
        private readonly checkInService: CheckInService,
    ) { }

    @Get()
    async getRanking(@Query() query: RankingQueryDto) {
        return await this.rankingService.getRanking(query)
    }

    @Get('daily')
    async getDailyDuration(@Query('grade') grade: string) {
        const users = grade && grade === 'all'
        ? await this.userService.findAll()
        : await this.userService.findByGrade(grade)

        const items = await Promise.all(users.map(async (user) => {
            const duration = await this.checkInService.sumUserDuration(user._id, "day")
            return {
                userId: user._id,
                nickname: user.nickname,
                grade: user.grade,
                pointsBalance: user.pointsBalance,
                todayDuration: duration,
                avatarUrl:user.avatarUrl
            }
        }))
        
        return items
    }
}
