import { Entity, Column, PrimaryGeneratedColumn, ManyToMany } from 'typeorm';
import type { Relation } from 'typeorm';
import { RoomType } from '../../room-types/entities/room-type.entity.js';

@Entity('room_amenitys')
export class RoomAmenity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ManyToMany(() => RoomType, (roomType) => roomType.roomAmenities)
  roomTypes: Relation<RoomType[]>;
}
