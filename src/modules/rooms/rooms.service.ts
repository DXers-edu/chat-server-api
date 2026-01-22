import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Room, RoomDocument } from "./schemas/room.schema";
import { randomBytes } from "crypto";

@Injectable()
export class RoomsService {
  constructor(@InjectModel(Room.name) private readonly roomModel: Model<RoomDocument>) {}

  async listMyRooms(userId: string) {

    return this.roomModel
      .find({ "members.userId": userId })
      .sort({ updatedAt: -1 })
      .select({
        title: 1,
        members: 1,
        createdBy: 1,
        lastMessageId: 1,
        lastMessagePreview: 1,
        lastMessageAt: 1,
        joinCode: 1,
        createdAt: 1,
        updatedAt: 1,
      })
      .lean()
      .exec();
  }

  async createRoom(params: { title: string; createdBy: string; memberIds?: string[] }) {
    const members = [
      { userId: params.createdBy, role: "owner" as const, joinedAt: new Date() },
      ...(params.memberIds ?? [])
        .map((id) => ({
          userId: id,
          role: "member" as const,
          joinedAt: new Date(),
        })),
    ];

    const dedup = new Map<string, (typeof members)[number]>();
    for (const m of members) dedup.set(m.userId, m);

    const joinCode = randomBytes(4).toString("hex");

    const created = await this.roomModel.create({
      title: params.title,
      createdBy: params.createdBy,
      members: [...dedup.values()],
      joinCode: joinCode,
    });

    return created;
  }

  async assertMember(roomId: string, userId: string) {
    const room = await this.roomModel
      .findOne({ _id: new Types.ObjectId(roomId), "members.userId": userId })
      .select({ _id: 1 })
      .lean()
      .exec();

    if (!room) throw new ForbiddenException("Not a member of this room");
    return true;
  }

  async updateLastMessage(params: {
    roomId: string;
    messageId: string;
    preview: string;
    at: Date;
  }) {
    await this.roomModel.updateOne(
      { _id: new Types.ObjectId(params.roomId) },
      {
        $set: {
          lastMessageId: new Types.ObjectId(params.messageId),
          lastMessagePreview: params.preview,
          lastMessageAt: params.at,
        },
      },
    );
  }

  async joinByCode(userId: string, joinCode: string) {
    const room = await this.roomModel.findOne({ joinCode });
    if (!room) throw new NotFoundException("방을 찾을 수 없습니다.");

    const exists = room.members.some(member => member.userId === userId);
    if (!exists) {
      room.members.push({ userId, role: "member", joinedAt: new Date() });
      await room.save();
    }

    return room;
  }
}
