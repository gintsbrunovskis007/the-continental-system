import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  JoinColumn,
  JoinTable,
  OneToMany,
} from "typeorm";
import { Hotel } from "../../hotels/entities/hotel.entity.js";
import { RoomType } from "../../room-types/entities/room-type.entity.js";
import { RoomView } from "../../room-views/entities/room-view.entity.js";
import type { Relation } from "typeorm";
import { Reservation } from "../../reservations/entities/reservation.entity.js";

@Entity("rooms")
export class Room {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  number: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price_adjustment: number;

  @Column({ default: true })
  is_available: boolean;

  @ManyToOne(() => Hotel, (hotel) => hotel.rooms)
  @JoinColumn({ name: "hotel_id" })
  hotel: Relation<Hotel>;

  @ManyToOne(() => RoomType, (roomType) => roomType.rooms)
  @JoinColumn({ name: "room_type_id" })
  roomType: Relation<RoomType>;

  @ManyToMany(() => RoomView, (roomView) => roomView.rooms)
  @JoinTable({
    name: "room_room_view",
    joinColumn: { name: "room_id" },
    inverseJoinColumn: { name: "room_view_id" },
  })
  roomViews: Relation<RoomView[]>;

  @OneToMany(() => Reservation, (reservation) => reservation.room)
  reservations: Reservation[];
}
