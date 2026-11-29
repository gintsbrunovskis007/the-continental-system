import { IsNotEmpty, IsString, IsNumber, Min } from "class-validator";

export class CreateHotelServiceDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(0)
  price: number;
}
