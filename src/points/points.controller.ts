import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { PointsService } from './points.service';

@Controller('points')
export class PointsController {
    constructor(
        private readonly pointsService: PointsService
    ) {}

    @Post('getBalance')
    async getBalance(
        @CurrentUser() user: any
    ) {
        return this.pointsService.getBalance(user.sub)
    }

    @Post('costPoints')
    async costPoints(
        @CurrentUser() user: any,
        @Body() params: any
    ) {
        return this.pointsService.addPoints(user.sub,params.cost,false)
    }
} 
