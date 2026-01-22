import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Message, MessageDocument } from "./schemas/message.schema";
import { RoomsService } from "../rooms/rooms.service";

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private readonly messageModel: Model<MessageDocument>,
    private readonly roomsService: RoomsService,
  ) {}

  async listRoomMessages(params: { roomId: string; userId: string; cursor?: string; limit?: number }) {
    await this.roomsService.assertMember(params.roomId, params.userId);

    const limit = Math.min(params.limit ?? 20, 50);
    const roomObjectId = new Types.ObjectId(params.roomId);

    const filter: any = { roomId: roomObjectId };

    if (params.cursor) {
      if (!Types.ObjectId.isValid(params.cursor)) throw new BadRequestException("Invalid cursor");

      const cursorDoc = await this.messageModel
        .findById(new Types.ObjectId(params.cursor))
        .select({ createdAt: 1 })
        .lean()
        .exec();

      if (!cursorDoc) throw new BadRequestException("Cursor message not found");

      filter.$or = [
        { createdAt: { $lt: cursorDoc.createdAt } },
        { createdAt: cursorDoc.createdAt, _id: { $lt: new Types.ObjectId(params.cursor) } },
      ];
    }

    const items = await this.messageModel
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1)
      .lean()
      .exec();

    const hasNext = items.length > limit;
    const sliced = hasNext ? items.slice(0, limit) : items;

    const nextCursor = hasNext ? sliced[sliced.length - 1]._id.toString() : null;

    return {
      items: sliced.map((m) => ({
        id: m._id.toString(),
        roomId: m.roomId.toString(),
        senderId: m.senderId.toString(),
        content: m.content,
        createdAt: m.createdAt,
      })),
      nextCursor,
      hasNext,
    };
  }

  async createRoomMessage(params: { roomId: string; userId: string; content: string }) {
    await this.roomsService.assertMember(params.roomId, params.userId);

    const created = await this.messageModel.create({
      roomId: new Types.ObjectId(params.roomId),
      senderId: new Types.ObjectId(params.userId),
      content: params.content,
    });

    await this.roomsService.updateLastMessage({
      roomId: params.roomId,
      messageId: created._id.toString(),
      preview: params.content.slice(0, 60),
      at: created.createdAt,
    });

    return {
      id: created._id.toString(),
      roomId: created.roomId.toString(),
      senderId: created.senderId.toString(),
      content: created.content,
      createdAt: created.createdAt,
    };
  }
}
