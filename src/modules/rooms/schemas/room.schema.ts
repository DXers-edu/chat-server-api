import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type RoomDocument = HydratedDocument<Room>;

@Schema({ _id: false })
export class RoomMember {
  @Prop({ type: String, required: true, ref: "User", index: true })
  userId: string;

  @Prop({ required: true, default: "member" })
  role: "owner" | "member";

  @Prop({ required: true, default: Date.now })
  joinedAt: Date;
}

const RoomMemberSchema = SchemaFactory.createForClass(RoomMember);

@Schema({ collection: "rooms", timestamps: true })
export class Room {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ type: [RoomMemberSchema], required: true, default: [] })
  members: RoomMember[];

  @Prop({ type: Types.ObjectId, required: true, ref: "User", index: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: false, ref: "Message", default: null })
  lastMessageId?: Types.ObjectId | null;

  @Prop({ required: false, default: null })
  lastMessagePreview?: string | null;

  @Prop({ required: false, default: null })
  lastMessageAt?: Date | null;

  @Prop({ required: true, unique: true, index: true })
  joinCode: string;
}

export const RoomSchema = SchemaFactory.createForClass(Room);
RoomSchema.index({ "members.userId": 1, updatedAt: -1 });
