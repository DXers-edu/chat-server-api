import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { RequestUser } from "../../common/types/request-user.type";
import { RoomsService } from "./rooms.service";
import { CreateRoomDto } from "./dto/create-room.dto";

@UseGuards(JwtAuthGuard)
@Controller("rooms")
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.roomsService.listMyRooms(user.userId);
  }

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateRoomDto) {
    return this.roomsService.createRoom({
      title: dto.title,
      createdBy: user.userId,
      memberIds: dto.memberIds ?? [],
    });
  }
  
  @Post("join")
  joinRoom(@CurrentUser() user: RequestUser, @Body() body: { joinCode: string }) {
    return this.roomsService.joinByCode(user.userId, body.joinCode);
  }
}
