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

    async addPoints(userId: string, amount: number): Promise<void> {
        if (amount <= 0) return;

        await this.pointAccountModel.updateOne(
            { userId },
            { $inc: { balance: amount } },
            { upsert: true }
        )
    }

    async getBalance(userId:string): Promise<number> {
        const account = await this.pointAccountModel.findOne({ userId })
        return account?.balance || 0
    }
}
