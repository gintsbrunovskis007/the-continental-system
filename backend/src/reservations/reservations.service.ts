import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { CreateReservationDto } from "./dto/create-reservation.dto.js";
import { UpdateReservationDto } from "./dto/update-reservation.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan, MoreThan, Not, In } from "typeorm";
import { Reservation } from "./entities/reservation.entity.js";
import { User } from "../users/entities/user.entity.js";
import { Room } from "../rooms/entities/room.entity.js";
import { RoomType } from "../room-types/entities/room-type.entity.js";
import { ReservationStatus } from "./enums/reservation-status.enum.js";

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Room)
    private readonly roomRepository: Repository<Room>,

    @InjectRepository(RoomType)
    private readonly roomTypeRepository: Repository<RoomType>,
  ) {}

  async create(createReservationDto: CreateReservationDto) {
    const user = await this.userRepository.findOneBy({
      id: createReservationDto.userId,
    });

    const room = await this.roomRepository.findOne({
      where: { id: createReservationDto.roomId },
      relations: { roomType: true },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (!room) {
      throw new NotFoundException("Room not found");
    }

    const roomType = room.roomType;

    if (!roomType) {
      throw new NotFoundException("Room type not found");
    }

    const checkIn = new Date(createReservationDto.checkIn);
    const checkOut = new Date(createReservationDto.checkOut);

    if (checkOut <= checkIn) {
      throw new BadRequestException("Check-out must be after check-in");
    }

    const overlappingReservation = await this.reservationRepository.findOne({
      where: {
        room: { id: room.id },
        check_in: LessThan(checkOut),
        check_out: MoreThan(checkIn),
        reservation_status: Not(ReservationStatus.CANCELLED),
      },
    });

    if (overlappingReservation) {
      throw new ConflictException("Room is already reserved for these dates");
    }

    const nights = Math.ceil(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24),
    );

    const roomBasePrice = Number(roomType.base_price);

    const priceAdjustment = Number(room.price_adjustment);

    const calculatedTotalPrice = Number(
      ((roomBasePrice + priceAdjustment) * nights).toFixed(2),
    );

    const reservation = this.reservationRepository.create({
      check_in: createReservationDto.checkIn,
      check_out: createReservationDto.checkOut,
      total_price: calculatedTotalPrice,
      user,
      room,
    });

    const savedReservation = await this.reservationRepository.save(reservation);

    const { password, ...userWithoutPassword } = savedReservation.user;

    return {
      ...savedReservation,
      user: userWithoutPassword,
    };
  }

  findAll() {
    return `This action returns all reservations`;
  }

  findOne(id: number) {
    return `This action returns a #${id} reservation`;
  }

  update(id: number, updateReservationDto: UpdateReservationDto) {
    return `This action updates a #${id} reservation`;
  }

  remove(id: number) {
    return `This action removes a #${id} reservation`;
  }
}
