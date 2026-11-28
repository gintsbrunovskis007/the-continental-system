import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { RoomTypeName } from "../enums/room-type-name.enum.js";

@Entity("room_types")
export class RoomType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "enum",
    enum: RoomTypeName,
  })
  name: RoomTypeName;

  @Column({ type: "int" })
  max_occupancy: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  base_price: number;
}
