import { Inject, Injectable } from '@nestjs/common';
import { CheckInService } from 'src/checkIn/checkIn.service';
import { UserService } from 'src/user/user.service';
import { RankingQueryDto, SortBy, TimeRange } from './dto/ranking-query.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { RankingItemDto } from './dto/ranking-item.dto';
import * as cacheManager_1 from 'cache-manager';
import { PointsService } from 'src/points/points.service';

@Injectable()
export class RankingService {
    constructor(
        private checkInService: CheckInService,
        private userService: UserService,
        private pointsService: PointsService,
        @Inject(CACHE_MANAGER) private cacheManager: cacheManager_1.Cache
    ) { }

    async getRanking(query: RankingQueryDto) {
        const { timeRange, grade, sortBy } = query
        const cacheKey = this.getCacheKey(timeRange, grade, sortBy)

        const cached = await this.cacheManager.get<RankingItemDto[]>(cacheKey)
        // if (cached) return cached

        const users = grade
            ? await this.userService.findByGrade(grade)
            : await this.userService.findAll()

        const items: RankingItemDto[] = await Promise.all(
            users.map(async (user) => {
                const userId = user._id
                const balance = await this.pointsService.getBalance(userId.toString())
                const totalDuration = await this.checkInService.sumUserDuration(
                    userId,
                    timeRange as any
                )

                return {
                    userId,
                    username: user.username,
                    nickname: user.nickname,
                    grade: user.grade,
                    totalDuration,
                    pointsBalance: balance,
                    rank: 0,
                }
            })
        )

        const sorted = [...items].sort((a, b) => {
            if (sortBy === SortBy.DURATION) {
                return b.totalDuration - a.totalDuration
            } else {
                return b.pointsBalance - a.pointsBalance
            }
        })

        const ranked = sorted.reduce<RankingItemDto[]>((acc, item, index) => {
            let currentRank: number;
            if (index === 0) {
                currentRank = 1
            } else {
                const prevItem = acc[index - 1]
                const isSameAsPrev = sortBy === SortBy.DURATION
                    ? item.totalDuration === prevItem.totalDuration
                    : item.pointsBalance === prevItem.pointsBalance

                currentRank = isSameAsPrev ? prevItem.rank : index + 1
            }
            acc.push({ ...item, rank: currentRank });
            return acc;
        }, []);

        // await this.cacheManager.set(cacheKey, ranked, 600000)

        return ranked
    }

    async invalidateCache(
        timeRange: TimeRange,
        grade?: string,
        sortBy?: SortBy,
    ) {
        let pattern = this.getCachePattern(timeRange, grade, sortBy)
        const keys = await (this.cacheManager.stores as any).keys(pattern);
        console.log('清理缓存: ', pattern, "匹配到的键值: ", keys)
        await Promise.all(keys.map((k) => this.cacheManager.del(k)));
    }

    private getCachePattern(timeRange: TimeRange, grade?: string, sortBy?: SortBy): string {
        const gradeStr = grade !== undefined ? grade : "all"
        const sortByStr = sortBy ? sortBy : "*"
        return `ranking:${timeRange}:${gradeStr}:${sortByStr}`
    }

    private getCacheKey(timeRange, grade?: string, sortBy?: SortBy): string {
        const gradeStr = grade || 'all';
        return `ranking:${timeRange}:${gradeStr}:${sortBy}`
    }
}
