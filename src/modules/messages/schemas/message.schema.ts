import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type MessageDocument = HydratedDocument<Message>;

@Schema({ collection: "messages", timestamps: true })
export class Message {
  @Prop({ type: Types.ObjectId, required: true, ref: "Room", index: true })
  roomId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: "User", index: true })
  senderId: Types.ObjectId;

  @Prop({ required: true })
  content: string;

  @Prop({ default: Date.now })
  createdAt: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
MessageSchema.index({ roomId: 1, createdAt: -1 });
