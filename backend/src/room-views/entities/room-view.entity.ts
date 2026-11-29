import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from "typeorm";
import { Room } from "../../rooms/entities/room.entity.js";
import type { Relation } from "typeorm";

@Entity("room_views")
export class RoomView {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;

  @ManyToMany(() => Room, (room) => room.roomViews)
  rooms: Relation<Room[]>;
}
