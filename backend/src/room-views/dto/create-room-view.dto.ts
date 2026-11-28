import { IsNotEmpty, IsString } from "class-validator";

export class CreateRoomViewDto {
  @IsNotEmpty()
  @IsString()
  name: string;
}
