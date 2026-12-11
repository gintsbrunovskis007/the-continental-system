import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { ReservationStatus } from '../enums/reservation-status.enum.js';
import { User } from '../../users/entities/user.entity.js';
import { Room } from '../../rooms/entities/room.entity.js';
import type { Relation } from 'typeorm';
import { Payment } from '../../payments/entities/payment.entity.js';
import { HotelService } from '../../hotel-services/entities/hotel-service.entity.js';

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'check_in', type: 'date' })
  checkIn: Date;

  @Column({ name: 'check_out', type: 'date' })
  checkOut: Date;

  @Column({ name: 'total_price', type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({
    name: 'reservation_status',
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  reservationStatus: ReservationStatus;

  @ManyToOne(() => User, (user) => user.reservations, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  @ManyToOne(() => Room, (room) => room.reservations, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'room_id' })
  room: Relation<Room>;

  @OneToOne(() => Payment, (payment) => payment.reservation)
  payment: Relation<Payment>;

  @ManyToMany(() => HotelService, (hotelService) => hotelService.reservations)
  @JoinTable({
    name: 'reservation_hotel_service',
    joinColumn: { name: 'reservation_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'hotel_service_id', referencedColumnName: 'id' },
  })
  hotelServices?: Relation<HotelService[]>;
}
