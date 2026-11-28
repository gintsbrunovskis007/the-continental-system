import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity("room_amenitys")
export class RoomAmenity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;
}
