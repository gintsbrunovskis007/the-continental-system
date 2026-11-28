import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Role } from "../../auth/enums/role.enum.js";
import { Room } from "../../rooms/entities/room.entity.js";
import type { Relation } from "typeorm";

@Entity("hotels")
export class Hotel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "varchar", length: 2 })
  country: string;

  @Column({ type: "varchar", length: 100 })
  city: string;

  @Column({ type: "varchar", length: 100 })
  address: string;

  @Column({ type: "varchar", length: 100, unique: true })
  email: string;

  @Column({ type: "varchar", length: 100, unique: true })
  phone_number: string;

  @OneToMany(() => Room, (room) => room.hotel)
  rooms: Relation<Room[]>;
}
