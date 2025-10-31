import { Types } from "mongoose";

export class RankingItemDto {
    userId: Types.ObjectId;
    username: string;
    nickname: string;
    grade: string;
    totalDuration: number;
    pointsBalance: number;
    rank: number;
}