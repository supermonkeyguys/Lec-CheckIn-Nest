import { Injectable, Logger } from "@nestjs/common";
import { WeeklySummaryService } from "./weekly-summary.service";
import { Cron } from "@nestjs/schedule";



@Injectable() 
export class WeeklySummaryTask {
    private readonly logger = new Logger(WeeklySummaryTask.name)

    constructor(private readonly summaryService: WeeklySummaryService) {}

    @Cron('5 0 * * 1',{ 
        timeZone: 'Asia/Sichuan'
    })
    async handleWeeklySummary(){ 
        this.logger.log('开始执行周结算')
        await this.summaryService.getWeeklySummaries()
    }
}