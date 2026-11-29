import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { ReservationStatus } from "../enums/reservation-status.enum.js";
import { User } from "../../users/entities/user.entity.js";
import { Room } from "../../rooms/entities/room.entity.js";
import type { Relation } from "typeorm";

@Entity("reservations")
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  checkIn: Date;

  @Column()
  checkOut: Date;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;

  @Column({
    type: "enum",
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  reservationStatus: ReservationStatus;

  @ManyToOne(() => User, (user) => user.reservations)
  user: Relation<User>;

  @ManyToOne(() => Room, (room) => room.reservations)
  room: Relation<Room>;
}
