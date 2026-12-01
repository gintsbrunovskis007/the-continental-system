import { PrimaryGeneratedColumn, Column, Entity, ManyToMany } from "typeorm";
import { Reservation } from "../../reservations/entities/reservation.entity.js";
import type { Relation } from "typeorm";

@Entity("hotel_services")
export class HotelService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;

  @ManyToMany(() => Reservation, (reservation) => reservation.hotelServices)
  reservations: Relation<Reservation[]>;
}
