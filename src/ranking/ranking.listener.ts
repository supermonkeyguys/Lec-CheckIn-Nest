import { Injectable } from "@nestjs/common";
import { RankingService } from "./ranking.service";
import { RankingGateway } from "./ranking.gateway";
import { UserService } from "src/user/user.service";
import { OnEvent } from "@nestjs/event-emitter";
import { SortBy, TimeRange } from "./dto/ranking-query.dto";

@Injectable()
export class RankingListener {
    constructor(
        private rankingService: RankingService,
        private rankingGateway: RankingGateway,
        private userService: UserService,
    ) { }

    @OnEvent('checkIn.created')
    async handleCheckInCreated(event: { userId: string }) {
        await this.refreshRanking(event.userId, SortBy.DURATION);
    }

    @OnEvent('user.created')
    async handleCheckInUserCreated(event: { userId: string }) {
        await this.refreshRanking(event.userId, SortBy.DURATION)
    }

    @OnEvent('user.pointsUpdated')
    async handlePointsUpdated(event: { userId: string }) {
        await this.refreshRanking(event.userId, SortBy.POINTS)
    }

    private async refreshRanking(userId: string, sortBy: SortBy) {
        const user = await this.userService.findById(userId);
        const grade = user.grade;
        const timeRanges: TimeRange[] = ["day", "total", "week", "month"];

        for (const timeRange of timeRanges) {
            await this.rankingService.invalidateCache(timeRange, grade, sortBy);
            await this.rankingService.invalidateCache(timeRange, undefined, sortBy);
        }

        for (const timeRange of timeRanges) {
            await this.rankingGateway.broadcastUpdate({
                timeRange,
                grade,
                sortBy,
            });
            await this.rankingGateway.broadcastUpdate({
                timeRange,
                grade:undefined,
                sortBy,
            });
        }
    }
}