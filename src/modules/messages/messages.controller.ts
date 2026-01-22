import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { RequestUser } from "../../common/types/request-user.type";
import { ParseObjectIdPipe } from "../../common/pipes/parse-objectid.pipe";
import { MessagesService } from "./messages.service";
import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessagesDto } from "./dto/list-messages.dto";

@UseGuards(JwtAuthGuard)
@Controller("rooms/:roomId/messages")
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  list(
    @CurrentUser() user: RequestUser,
    @Param("roomId", ParseObjectIdPipe) roomId: string,
    @Query() query: ListMessagesDto,
  ) {
    return this.messagesService.listRoomMessages({
      roomId,
      userId: user.userId,
      cursor: query.cursor,
      limit: query.limit,
    });
  }

  @Post()
  create(
    @CurrentUser() user: RequestUser,
    @Param("roomId", ParseObjectIdPipe) roomId: string,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagesService.createRoomMessage({
      roomId,
      userId: user.userId,
      content: dto.content,
    });
  }
}
