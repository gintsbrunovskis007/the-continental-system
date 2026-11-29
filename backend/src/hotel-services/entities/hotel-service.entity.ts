import { PrimaryGeneratedColumn, Column, Entity } from "typeorm";

@Entity("hotel-services")
export class HotelService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  name: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;
}
