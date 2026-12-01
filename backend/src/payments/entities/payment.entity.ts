import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from "typeorm";
import type { Relation } from "typeorm";
import { Reservation } from "../../reservations/entities/reservation.entity.js";
import { PaymentStatus } from "../enums/payment-status.enum.js";
import { PaymentMethod } from "../enums/payment-method.enum.js";

@Entity("payments")
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: "enum",
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  payment_status: PaymentStatus;

  @Column({
    type: "enum",
    enum: PaymentMethod,
  })
  payment_method: PaymentMethod;

  @OneToOne(() => Reservation, (reservation) => reservation.payment)
  @JoinColumn({ name: "reservation_id" })
  reservation: Relation<Reservation>;
}
