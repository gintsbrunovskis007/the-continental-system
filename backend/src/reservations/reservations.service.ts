import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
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
import { HotelService } from "../hotel-services/entities/hotel-service.entity.js";
import { Role } from "../auth/enums/role.enum.js";

type Requester = { id: number; role: string };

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

    @InjectRepository(HotelService)
    private readonly hotelServiceRepository: Repository<HotelService>,
  ) {}

  async create(
    createReservationDto: CreateReservationDto,
    requester: Requester,
  ) {
    if (
      requester.role !== Role.ADMIN &&
      createReservationDto.userId !== requester.id
    ) {
      throw new ForbiddenException(
        "You can only create reservations for yourself",
      );
    }

    const { hotelServiceIds } = createReservationDto;

    const hotelServices = hotelServiceIds?.length
      ? await this.hotelServiceRepository.findBy({ id: In(hotelServiceIds) })
      : [];

    if (hotelServices.length !== (hotelServiceIds?.length ?? 0)) {
      throw new NotFoundException("Hotel service not found");
    }

    const hotelServicesTotal = hotelServices.reduce(
      (total, service) => total + Number(service.price),
      0,
    );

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
      ((roomBasePrice + priceAdjustment) * nights + hotelServicesTotal).toFixed(
        2,
      ),
    );

    const reservation = this.reservationRepository.create({
      check_in: createReservationDto.checkIn,
      check_out: createReservationDto.checkOut,
      total_price: calculatedTotalPrice,
      user,
      room,
      hotelServices,
    });

    const savedReservation = await this.reservationRepository.save(reservation);

    const { password, ...userWithoutPassword } = savedReservation.user;

    return {
      ...savedReservation,
      user: userWithoutPassword,
    };
  }

  async findAll(requester: Requester) {
    if (requester.role === Role.ADMIN) {
      return this.reservationRepository.find();
    }

    return this.reservationRepository.find({
      where: { user: { id: requester.id } },
    });
  }

  async findOne(id: number, requester: Requester) {
    const reservation = await this.reservationRepository.findOneBy({ id: id });

    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }

    if (requester.role !== Role.ADMIN) {
      const owned = await this.reservationRepository.existsBy({
        id,
        user: { id: requester.id },
      });

      if (!owned) {
        throw new ForbiddenException(
          "You do not have access to this reservation",
        );
      }
    }

    return reservation;
  }

  async update(
    id: number,
    updateReservationDto: UpdateReservationDto,
    requester: Requester,
  ) {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
      relations: { user: true, room: true },
    });

    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }

    if (
      requester.role !== Role.ADMIN &&
      reservation.user?.id !== requester.id
    ) {
      throw new ForbiddenException(
        "You do not have access to this reservation",
      );
    }

    if (reservation.reservation_status !== ReservationStatus.PENDING) {
      throw new ForbiddenException("Only pending reservations can be updated");
    }

    if (updateReservationDto.userId !== undefined) {
      const user = await this.userRepository.findOneBy({
        id: updateReservationDto.userId,
      });

      if (!user) {
        throw new NotFoundException("User not found");
      }

      reservation.user = user;
    }

    const roomId = updateReservationDto.roomId ?? reservation.room.id;

    const room = await this.roomRepository.findOne({
      where: { id: roomId },
      relations: { roomType: true },
    });

    if (!room) {
      throw new NotFoundException("Room not found");
    }

    const roomType = room.roomType;

    if (!roomType) {
      throw new NotFoundException("Room type not found");
    }

    const finalCheckIn =
      updateReservationDto.checkIn !== undefined
        ? new Date(updateReservationDto.checkIn)
        : new Date(reservation.check_in);

    const finalCheckOut =
      updateReservationDto.checkOut !== undefined
        ? new Date(updateReservationDto.checkOut)
        : new Date(reservation.check_out);

    if (
      Number.isNaN(finalCheckIn.getTime()) ||
      Number.isNaN(finalCheckOut.getTime())
    ) {
      throw new BadRequestException("Invalid reservation dates");
    }

    if (finalCheckOut <= finalCheckIn) {
      throw new BadRequestException("Check-out must be after check-in");
    }

    const overlappingReservation = await this.reservationRepository.findOne({
      where: {
        room: { id: room.id },
        id: Not(id),
        check_in: LessThan(finalCheckOut),
        check_out: MoreThan(finalCheckIn),
        reservation_status: Not(ReservationStatus.CANCELLED),
      },
    });

    if (overlappingReservation) {
      throw new ConflictException("Room is already reserved for these dates");
    }

    const nights = Math.ceil(
      (finalCheckOut.getTime() - finalCheckIn.getTime()) /
        (1000 * 60 * 60 * 24),
    );

    const roomBasePrice = Number(roomType.base_price);
    const priceAdjustment = Number(room.price_adjustment);

    const calculatedTotalPrice = Number(
      ((roomBasePrice + priceAdjustment) * nights).toFixed(2),
    );

    reservation.room = room;
    reservation.check_in = finalCheckIn;
    reservation.check_out = finalCheckOut;
    reservation.total_price = calculatedTotalPrice;

    const savedReservation = await this.reservationRepository.save(reservation);

    const { password, ...userWithoutPassword } = savedReservation.user;

    return {
      ...savedReservation,
      user: userWithoutPassword,
    };
  }

  async delete(id: number) {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
    });

    if (!reservation) {
      throw new NotFoundException(`Reservation with ID ${id} not found`);
    }

    await this.reservationRepository.remove(reservation);

    return {
      message: `Reservation with ID ${id} successfully deleted`,
    };
  }
}
