import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { HydratedDocument, Types } from "mongoose"
import { Theme } from "../dto/update-setting.dto"

export type UserDocument = HydratedDocument<User>

type SettingState = {
    reminderTime: number
    reminderInterval: number
    theme: string
    backgroundType: string
    backgroundImageSrc?: string
    backgroundVideoSrc?: string
}


@Schema({
    timestamps: true
})
export class User {
    @Prop({ required: true, unique: true })
    username: string
    @Prop({ required: true })
    password: string
    @Prop({ required: true })
    nickname: string
    @Prop({ required: true })
    grade: string
    @Prop({ default: 0 })
    pointsBalance: number
    @Prop({ default: '' })
    avatarUrl: string
    @Prop({
        type: Object,
        default: {
            reminderTime: 3 * 60 * 60 * 1000,
            reminderInterval: 30 * 60 * 1000,
            theme: Theme.LIGHT,
            backgroundType: 'none',
            backgroundImageSrc: '',
            backgroundVideoSrc: '',
        },
    })
    settings: {
        reminderTime: number;
        reminderInterval: number;
        theme: Theme;
        backgroundType: string
        backgroundImageSrc: string;
        backgroundVideoSrc: string;
    };

    @Prop({ type:Types.ObjectId, ref: 'weeklySummary', default: null })
    lastWeeklySummaryId?: Types.ObjectId
    @Prop({ default: null })
    lastSettledAt?: Date
    @Prop({
        type: Types.ObjectId
    })
    currentCheckInState: {
        isCheckIn: boolean,
        startTime: Date | null,
    }
  userId: any
}

export const UserSchema = SchemaFactory.createForClass(User)