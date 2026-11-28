import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { RoomTypeName } from "../enums/room-type-name.enum.js";
import { Room } from "../../rooms/entities/room.entity.js";
import type { Relation } from "typeorm";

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

  @OneToMany(() => Room, (room) => room.roomType)
  rooms: Relation<Room[]>;
}
