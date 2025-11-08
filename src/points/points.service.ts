import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PointAccount, PointAccountDocument } from './schemas/point-account.schema';
import { Model } from 'mongoose';

@Injectable()
export class PointsService {
    constructor(
        @InjectModel(PointAccount.name)
        private pointAccountModel: Model<PointAccountDocument>
    ) { }

    private async getOrCreateAccount(userId: string): Promise<PointAccountDocument> {
        let account = await this.pointAccountModel.findOne({ userId })
        if (!account) {
            account = await this.pointAccountModel.create({ userId })
        }

        return account
    }

    async addPoints(userId: string, amount: number,isUseCard:boolean): Promise<any> {
        if (amount === null) {
            return {
                message: '客户端错误',
                ok: false
            }
        }

        const balance = await this.getBalance(userId) 
        if(!isUseCard && amount < 0 && balance + amount < 0) {
            return {
                message: '余额不足😭, 快来打卡积攒积分吧! ! !',
                ok: false,
            }
        } 

        console.log(1111)
        console.log(amount)

        await this.pointAccountModel.updateOne(
            { userId },
            { $inc: { balance: amount } },
            { upsert: true }
        )

        return {
            message: '积分更新成功',
            ok: true
        }
    }

    async getBalance(userId: string): Promise<number> {
        const account = await this.pointAccountModel.findOne({ userId })
        return account?.balance || 0
    }
}
