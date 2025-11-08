import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Card, CardDocument } from './schemas/card.schema';
import { Model } from 'mongoose';
import { PointsService } from 'src/points/points.service';
import { CheckInService } from 'src/checkIn/checkIn.service';
import { UserService } from 'src/user/user.service';
import { Item, ITEMS, LotteryResult, PRIZE_CONFIG, RARITY_CONFIG } from './utils/item';
import { getRandomItemByWeight } from './utils/getRandomItemByWeight';
import { generateLotteryResults } from './utils/generateLotteryResults';

@Injectable()
export class DrawCardService {
    constructor(
        @InjectModel(Card.name) private cardModel: Model<CardDocument>,
        private readonly userService: UserService,
        private readonly pointsService: PointsService,
        private readonly checkInService: CheckInService,
    ) { }

    private readonly WEIGHTED_ITEMS = ITEMS.map(item => ({
        item,
        weight: RARITY_CONFIG[item.rarity].weight
    }))

    private readonly allowCard = [
        'pointsCard',
        'strikeCard',
        'addCheckInCard',
        'theftCard',
    ]
    async getOrcCardAccount(userId: string) {
        const account = await this.cardModel.findOneAndUpdate(
            { userId },
            {},
            {
                upsert: true,
                setDefaultsOnInsert: true,
                new: true,
            }
        );
        return account;
    }

    async getAllCard(userId: string) {
        const account = await this.getOrcCardAccount(userId)

        if (!account) {
            return {
                message: '获取卡片信息失败',
                ok: false,
            }
        }

        return {
            message: '获取卡片成功',
            ok: true,
            account,
        }
    }

    async useSlotMachine(userId: string) {

        try {
            await this.pointsService.addPoints(userId, -60, false)
            const results = generateLotteryResults()
            const prize = await this.handleSlotPrize(userId, results)

            return {
                message: '抽奖成功',
                ok: true,
                data: {
                    results,
                    prize,
                }
            }

        } catch (err) {
            console.error(err)
            return {
                message: '抽奖失败',
                ok: false,
                data: null
            }
        }

    }

    private async handleSlotPrize(
        userId: string,
        results: string[]
    ): Promise<LotteryResult['prize']> {
        const [r1, r2, r3] = results

        if (r1 === r2 && r2 === r3) {
            const config = PRIZE_CONFIG[r1]

            if (!config) {
                return {
                    type: null,
                    value: 0,
                    message: '未知奖品'
                }
            }

            switch (config.type) {
                case 'time':
                    await this.checkInService.addCheckInRecord(config.value, userId, 30)
                    break

                case 'points':
                    await this.pointsService.addPoints(userId, config.value, false)
                    break

                case 'penalty':
                    await this.checkInService.addCheckInRecord(config.value, userId, 0)
                    break
            }

            return {
                type: config.type,
                value: config.value,
                message: config.message
            }
        }

        return {
            type: null,
            value: 0,
            message: r1 === r2 || r2 === r3 || r1 === r3
                ? '就差一点点，再试一次？'
                : '有点倒霉'
        }
    }

    async drawCard(userId: string) {
        const balance = await this.pointsService.getBalance(userId)

        if (balance <= 180) {
            return {
                message: '余额不足😭, 快去打卡积攒积分吧',
                ok: false,
            }
        }

        const selectedItem: Item = getRandomItemByWeight(this.WEIGHTED_ITEMS)

        try {
            await this.pointsService.addPoints(userId, -180, false)
            await this.cardModel.updateOne(
                { userId },
                { $inc: { [selectedItem.cardType]: 1 } },
                { upsert: true, }
            )

            return {
                message: `抽取成功`,
                ok: true,
                cardType: selectedItem.cardType,
            }
        } catch (err) {
            console.error(err)
            return {
                message: '服务开小差了',
                ok: false,
            }
        }
    }

    async saveNewCard(userId: string, cardName: string) {
        if (!this.allowCard.includes(cardName)) {
            throw new BadRequestException(`Invalid Card Name: ${cardName}`)
        }

        const update = { $inc: { [cardName]: 1 } }

        const result = await this.cardModel.findOneAndUpdate(
            { userId },
            update,
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        )

        if (!result) {
            return {
                message: '存入失败',
                ok: false,
            }
        }

        return {
            message: '存入成功',
            ok: true,
        }
    }

    async useCard(userId: string, params: any) {
        const cardName = params.cardName
        const account = await this.cardModel.findOne({ userId })

        if (!account) {
            return { message: '用户卡片账户不存在', ok: false };
        }

        if (account[cardName] <= 0)
            return {
                message: '没有获取该卡片, 快去抽奖吧',
                ok: false,
            }

        account[cardName] -= 1;
        await account.save()

        switch (cardName) {
            case 'pointsCard': {
                return await this.pointsService.addPoints(userId, 120, true)
            }
            case 'strikeCard': {
                return await this.useStrikeCard(params.username)
            }
            case 'checkInCard': {
                return await this.useCheckInCard(params.username)
            }
            case 'theftCard': {
                return await this.useTheftCard(userId, params.username)
            }
            case 'betCard': {
                return await this.useBetCard(userId)
            }
            case 'okCard': {
                return await this.useOkCard(userId,params.username) 
            } 
            case 'divideCard': {
                return await this.useDivideCard(userId,params.username)
            }
            default: {
                throw new NotFoundException(`Card with name: "${cardName} not found"`)
            }
        }
    }


    async useStrikeCard(username: string) {
        const user = await this.userService.findByUsername(username)

        const userId = user?._id.toString()

        await this.pointsService.addPoints(userId, -120, true)

        return {
            message: '使用成功',
            ok: true,
        }
    }

    async useCheckInCard(username: string) {
        const user = await this.userService.findByUsername(username)

        const userId = user?._id.toString()

        await this.checkInService.addCheckInRecord(30 * 60 * 1000, userId, 30)

        return {
            message: '使用成功',
            ok: true,
        }
    }

    async useTheftCard(userIdA: string, username: string) {
        const user = await this.userService.findByUsername(username)

        const userIdB = user?._id.toString()

        const savedA = await this.checkInService.addCheckInRecord(30 * 60 * 1000, userIdA, 30)
        if (!savedA) {
            return {
                message: '使用失败',
                ok: true,
            }
        }

        const savedB = await this.checkInService.addCheckInRecord(-30 * 60 * 1000, userIdB, -30)
        if (!savedB) {
            return {
                message: '使用失败',
                ok: false,
            }
        }

        return {
            message: '使用成功',
            ok: true,
        }
    }

    async useDivideCard(userIdA: string, username: string) {
        if(username === 'Cookie') {
            return {
                message: '金刚霸体, 皮什么, 你的卡也没了🥷',
                ok: true,
            }
        }
        const user = await this.userService.findByUsername(username)
        const userIdB = user?._id.toString()

        const balanceA = await this.pointsService.getBalance(userIdA)
        const balanceB = await this.pointsService.getBalance(userIdB)

        const divideValue = Math.floor(balanceB / 2)

        const getValue = Math.floor(balanceA + divideValue) / 2

        try {
            const savedA = await this.pointsService.addPoints(userIdA, getValue - balanceA, true)

            const savedB = await this.pointsService.addPoints(userIdB, -balanceB + getValue, true)

            return {
                message: '使用成功',
                ok: true,
            }
        } catch (err) {
            console.error(err)
            return {
                message: '使用失败',
                ok: false,
            }
        }
    }

    async useOkCard(userIdA: string, username: string) {
        const user = await this.userService.findByUsername(username)
        const userIdB = user?._id.toString()

        const random = Math.random()

        try {

            if (random <= 0.2) {
                await this.pointsService.addPoints(userIdA, 120, true)
                await this.pointsService.addPoints(userIdB, -120, true)
            } else {
                await this.pointsService.addPoints(userIdA, 60, true)
                await this.pointsService.addPoints(userIdB, -60, true)
            }

            return {
                message: '使用成功',
                ok: true,
            }
        } catch (err) {
            console.log(err)
            return {
                message: '使用失败',
                ok: false,
            }
        }
    }

    async useBetCard(userId:string) {
        const random = Math.random()

        try {

            if(random < 0.5) {
                await this.checkInService.addCheckInRecord(-30 * 60 * 1000, userId, -30)
                
                return {
                    message: 'GG, 半小时和30分就这么没了😭',
                    ok:true,
                }
            } else {
                await this.checkInService.addCheckInRecord(30 * 60 * 1000, userId, 30)
                
                return {
                    message: '恭喜获得半小时+30积分! ! !',
                    ok: true,
                }
            }
        } catch (err) {
            console.error(err)
            return {
                message: '使用失败',
                ok: false,
            }
        }
    }
}
