import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";



export type CardDocument = HydratedDocument<Card>

@Schema({
    timestamps: true
})
export class Card {
    @Prop({ required: true, unique: true, index: true })
    userId: string
    @Prop({ default: 0 })
    pointsCard: number
    @Prop({ default: 0 })
    strikeCard: number
    @Prop({ default: 0 })
    checkInCard: number
    @Prop({ default: 0 })
    theftCard: number
    @Prop({ default: 0 })
    betCard: number
    @Prop({ default: 0 })
    okCard: number
    @Prop({ default: 0 })
    divideCard: number
}

export const CardSchema = SchemaFactory.createForClass(Card)