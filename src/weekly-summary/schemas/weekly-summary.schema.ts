import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";


export type WeeklySummaryDocument = HydratedDocument<WeeklySummary>

@Schema({ timestamps: true })
export class WeeklySummary {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    userId: Types.ObjectId
    @Prop({ required: true })
    weekStart: Date
    @Prop({ required: true })
    weekEnd: Date
    @Prop({ default: 0 })
    totalHours: number
    @Prop({ default: 0 })
    totalDays: number
    @Prop({ type: Object, default: {} })
    dailyTotals: Record<string, number>
}

export const WeeklySummarySchema = SchemaFactory.createForClass(WeeklySummary)

WeeklySummarySchema.index({ userId: 1, weekStart: 1 }, { unique: true })