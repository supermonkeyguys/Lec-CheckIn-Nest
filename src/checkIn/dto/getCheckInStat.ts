export interface getCheckInStat {
    startDate: string;
    endDate: string;
    page: number;
    pageSize: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc'
}