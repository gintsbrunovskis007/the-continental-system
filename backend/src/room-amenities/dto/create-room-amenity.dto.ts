import { IsNotEmpty, IsString } from 'class-validator';

export class CreateRoomAmenityDto {
  @IsNotEmpty()
  @IsString()
  name: string;
}
