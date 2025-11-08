import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';
import { DrawCardService } from './draw-card.service';

@Controller('draw-card')
export class DrawCardController {
    constructor(
        private readonly drawCardService: DrawCardService
    ) { }

    @Post('drawCard')
    async drawCard(
        @CurrentUser() user: any
    ) {
        return await this.drawCardService.drawCard(user.sub)
    }

    @Post('getAllCard') 
    async getCard(
        @CurrentUser() user: any
    ) {
        return await this.drawCardService.getAllCard(user.sub)
    }

    @Post('saveCard')
    async saveCard(
        @CurrentUser() user: any,
        @Body() params: any
    ) {
        return this.drawCardService.saveNewCard(user.sub, params.cardName)
    }

    @Post('useSlotMachine')
    async useSlotMachine(
        @CurrentUser() user: any
    ) {
        return this.drawCardService.useSlotMachine(user.sub)
    }

    @Post('useCard')
    async useCard(
        @CurrentUser() user: any,
        @Body() params: any
    ) {
        return await this.drawCardService.useCard(user.sub,params)
    }
}
