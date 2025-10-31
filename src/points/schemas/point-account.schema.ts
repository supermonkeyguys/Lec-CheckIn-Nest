import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";



export type PointAccountDocument = HydratedDocument<PointAccount>

@Schema({
    timestamps: true
})
export class PointAccount {
    @Prop({ required: true, unique: true, index: true })
    userId: string
    @Prop({ default:0 })
    balance:number
}

export const PointAccountSchema = SchemaFactory.createForClass(PointAccount)