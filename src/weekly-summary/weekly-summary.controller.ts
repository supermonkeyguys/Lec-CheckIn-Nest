import { Controller, Post } from '@nestjs/common';
import { WeeklySummaryService } from './weekly-summary.service';
import { Public } from 'src/auth/decorators/public.decorator';

@Controller('weekly-summary')
export class WeeklySummaryController {
    constructor(private readonly weeklySummary: WeeklySummaryService) {}

    @Public()
    @Post('run')
    async runManually() {
        await this.weeklySummary.getWeeklySummaries() 
        return {
            message: '结算完成'
        }
    }
}
