import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreatePaymentDto } from "./dto/create-payment.dto.js";
import { UpdatePaymentDto } from "./dto/update-payment.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { QueryFailedError, Repository } from "typeorm";
import { Payment } from "./entities/payment.entity.js";
import { Reservation } from "../reservations/entities/reservation.entity.js";
import { Role } from "../auth/enums/role.enum.js";

type Requester = { id: number; role: string };

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  async create(
    createPaymentDto: CreatePaymentDto,
    requester: Requester,
  ) {
    const reservation = await this.reservationRepository.findOneBy({
      id: createPaymentDto.reservationId,
    });

    if (!reservation) {
      throw new NotFoundException(`Reservation not found`);
    }

    if (requester.role !== Role.ADMIN) {
      const owned = await this.reservationRepository.existsBy({
        id: reservation.id,
        user: { id: requester.id },
      });

      if (!owned) {
        throw new ForbiddenException(
          "You can only pay for your own reservations",
        );
      }
    }

    const payment = this.paymentRepository.create({
      amount: reservation.total_price,
      payment_method: createPaymentDto.paymentMethod,
      reservation,
    });

    try {
      const savedPayment = await this.paymentRepository.save(payment);

      return savedPayment;
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as any).driverError?.code === "23505"
      ) {
        throw new ConflictException(
          "Payment already exists for this reservation",
        );
      }

      throw error;
    }
  }

  async findAll() {
    return this.paymentRepository.find();
  }

  async findOne(id: number, requester: Requester) {
    const payment = await this.paymentRepository.findOneBy({ id: id });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    if (requester.role !== Role.ADMIN) {
      const owned = await this.paymentRepository.existsBy({
        id,
        reservation: { user: { id: requester.id } },
      });

      if (!owned) {
        throw new ForbiddenException("You do not have access to this payment");
      }
    }

    return payment;
  }

  async update(id: number, updatePaymentDto: UpdatePaymentDto) {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: {
        reservation: true,
      },
    });

    if (!payment) {
      throw new NotFoundException("Payment not found");
    }

    const reservation = payment.reservation;

    if (!reservation) {
      throw new NotFoundException(`Reservation not found`);
    }

    if (updatePaymentDto.paymentMethod !== undefined) {
      payment.payment_method = updatePaymentDto.paymentMethod;
    }

    payment.amount = reservation.total_price;

    if (updatePaymentDto.paymentStatus !== undefined) {
      payment.payment_status = updatePaymentDto.paymentStatus;
    }

    const savedPayment = await this.paymentRepository.save(payment);

    return savedPayment;
  }

  async delete(id: number) {
    const payment = await this.paymentRepository.findOne({ where: { id } });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    await this.paymentRepository.remove(payment);

    return {
      message: `Payment with ID ${id} successfully deleted`,
    };
  }
}
