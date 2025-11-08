import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/User.schema';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Types } from 'mongoose';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { PointsService } from 'src/points/points.service';
import { CheckInService } from 'src/checkIn/checkIn.service';

@Injectable()
export class UserService {
    constructor(
        @InjectModel(User.name) private readonly userModel,
        @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
        private readonly pointsService: PointsService,
        private readonly checkInService: CheckInService,
    ) { }

    async create(userData) {
        const createdUser = new this.userModel(userData)
        const savedUser = await createdUser.save()
        await this.eventEmitter.emit(savedUser.id)
        return savedUser
    }

    async findOne(username: string, password: string) {
        return await this.userModel.findOne({ username, password })
    }

    async findByUserId(userId: string): Promise<any> {
        const user = await this.userModel.findOne({ _id: new Types.ObjectId(userId) }).exec()

        if (!user) {
            throw new NotFoundException(`用户 ${userId} 不存在`);
        }

        return user
    }

    async existsByUserId(userId: string): Promise<boolean> {
        const count = await this.userModel.countDocument({ _id: new Types.ObjectId(userId) }).exec()
        return count > 0
    }

    

    async updateUserPoints(userId: string, points: number): Promise<UserDocument> {
        const updatedUser = await this.userModel
            .findByIdAndUpdate(
                userId,
                { $inc: { pointsBalance: points } },
                { new: true }
            )
            .exec();

        this.eventEmitter.emit('user.pointsUpdated', { userId })
        return updatedUser
    }

    async updateAvatar(userId: string, avatarUrl: string): Promise<UserDocument> {
        await this.findByUserId(userId)
        return this.userModel
            .findOneAndUpdate(
                { _id: new Types.ObjectId(userId) },
                { avatarUrl },
                { new: true }
            )
            .exec()
    }

    async updateUserInfo(userId: string, nickname): Promise<UserDocument> {
        await this.findByUserId(userId)

        return this.userModel
            .findOneAndUpdate(
                { _id: new Types.ObjectId(userId) },
                { nickname },
                { new: true, runValidators: true },
            )
            .exec()
    }

    async getUserInfo(
        userId: string
    ): Promise<{
        nickname: string;
        grade: string;
        pointsBalance: number;
        avatarUrl: string;
    }> {
        const user = await this.userModel.findOne({ _id: userId })
        const pointsBalance = await this.pointsService.getBalance(userId)

        const { nickname, grade, avatarUrl } = user

        return {
            nickname,
            grade,
            pointsBalance,
            avatarUrl,
        }
    }

    async getCurrentCheckInState(userId:string) {
        const user = await this.userModel.findOne({ _id:userId }).exec()

        if(!userId) {
            throw new NotFoundException('未找到用户')
        } 
    
        return user.currentCheckInState
    }

    async getSetting(userId: string) {
        const user = await this.userModel.findByUserId(userId).exec()

        return user.settings
    }

    async updateSetting(userId: string, settingDto: UpdateSettingDto) {
        const setObj: Record<string, any> = {}
        for (const [key, value] of Object.entries(settingDto)) {
            setObj[`settings.${key}`] = value
        }

        const updatedUser = await this.userModel
            .findOneAndUpdate(
                { _id: new Types.ObjectId(userId) },
                { $set: setObj },
                { new: true, select: 'settings' }
            )
            .exec()

        return updatedUser.settings;
    }

    async findByGrade(grade: string): Promise<UserDocument[]> {
        return this.userModel.find({ grade }).exec()
    }

    async findAll(): Promise<UserDocument[]> {
        return this.userModel.find().exec()
    }

    async findById(userId: string): Promise<UserDocument> {
        return this.userModel.findById(userId).exec()
    }

    async findByUsername(username:string): Promise<UserDocument> {
        const user = this.userModel.findOne({ username })

        if(!user) {
            throw new NotFoundException(`User with username: "${username}" not found`)
        }

        return user
    }

    async getMembersInfo(grade: string): Promise<{
        nickname: string,
        grade: string,
        pointsBalance: number,
        todayDuration: number,
        avatarUrl: string,
    }[]> {
        const users = grade && grade === 'all'
            ? await this.findAll()
            : await this.findByGrade(grade)

        const selectedUsers = await Promise.all(users.map(async (user) => {
            const todayDuration = await this.checkInService.sumUserDuration(user._id, 'day')
            const pointsBalance = await this.pointsService.getBalance(user._id.toString())
            return {
                username: user.username,
                nickname: user.nickname,
                grade: user.grade,
                pointsBalance,
                todayDuration,
                avatarUrl: user.avatarUrl
            }
        }))

        return selectedUsers
    }
}
