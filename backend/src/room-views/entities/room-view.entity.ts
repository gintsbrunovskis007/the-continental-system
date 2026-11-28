import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("room_views")
export class RoomView {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;
}
