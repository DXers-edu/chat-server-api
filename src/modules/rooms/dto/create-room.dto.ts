import { ArrayMaxSize, IsArray, IsOptional, IsString } from "class-validator";

export class CreateRoomDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  memberIds?: string[];
}
