import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type CheckInDocument = HydratedDocument<CheckIn>

export enum CheckInStatus {
    PENDING = 'pending',
    COMPLETED = 'completed'
}

@Schema({
    timestamps: true
})
export class CheckIn {
    @Prop({
        type: String,
        ref: 'User',
        required: 'true',
        index: 'true'
    })
    userId: string

    @Prop({ required: true, index: true })
    checkInDate: Date;

    @Prop({ required: true })
    startTime: Date;

    @Prop({ required: true })
    endTime: Date;

    @Prop({ required: true })
    duration: number

    @Prop({ default: 0 })
    rewardPoints: number

    @Prop({
        type: String,
        enum: CheckInStatus,
        default: CheckInStatus.COMPLETED
    })
    status: CheckInStatus
}

export const CheckInSchema = SchemaFactory.createForClass(CheckIn)

CheckInSchema.index({ userId: 1, checkInDate: 1 });
CheckInSchema.index({ startTime: 1 }); 
CheckInSchema.index({ rewardPoints: 1 })