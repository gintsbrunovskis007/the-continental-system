import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from "typeorm";
import { ReservationStatus } from "../enums/reservation-status.enum.js";
import { User } from "../../users/entities/user.entity.js";
import { Room } from "../../rooms/entities/room.entity.js";
import type { Relation } from "typeorm";
import { Payment } from "../../payments/entities/payment.entity.js";

@Entity("reservations")
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  check_in: Date;

  @Column()
  check_out: Date;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  total_price: number;

  @Column({
    type: "enum",
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  reservation_status: ReservationStatus;

  @ManyToOne(() => User, (user) => user.reservations)
  @JoinColumn({ name: "user_id" })
  user: Relation<User>;

  @ManyToOne(() => Room, (room) => room.reservations)
  @JoinColumn({ name: "room_id" })
  room: Relation<Room>;

  @OneToOne(() => Payment, (payment) => payment.reservation)
  payment: Relation<Payment[]>;
}
