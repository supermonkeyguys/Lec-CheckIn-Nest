export type TimeRange = 'day' | 'total' | 'week' | 'month'


export enum SortBy {
    DURATION = 'checkIn',
    POINTS = 'points',
}

export class RankingQueryDto {
    timeRange: TimeRange;
    grade?: string;
    sortBy: SortBy;
}