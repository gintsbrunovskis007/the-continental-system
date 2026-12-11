import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePaymentDto } from './dto/create-payment.dto.js';
import { UpdatePaymentDto } from './dto/update-payment.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Payment } from './entities/payment.entity.js';
import { Reservation } from '../reservations/entities/reservation.entity.js';
import { ReservationStatus } from '../reservations/enums/reservation-status.enum.js';
import { Role } from '../auth/enums/role.enum.js';

type Requester = { id: number; role: string };

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  async create(createPaymentDto: CreatePaymentDto, requester: Requester) {
    const reservation = await this.reservationRepository.findOne({
      where: { id: createPaymentDto.reservationId },
      relations: { user: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.reservationStatus === ReservationStatus.CANCELLED) {
      throw new ConflictException(
        'You cannot create a payment for a cancelled reservation',
      );
    }

    if (
      requester.role !== Role.ADMIN &&
      reservation.user?.id !== requester.id
    ) {
      throw new ForbiddenException(
        'You can only pay for your own reservations',
      );
    }

    const payment = this.paymentRepository.create({
      amount: reservation.totalPrice,
      paymentMethod: createPaymentDto.paymentMethod,
      reservation,
    });

    try {
      return await this.paymentRepository.save(payment);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as { driverError?: { code?: string } }).driverError?.code ===
          '23505'
      ) {
        throw new ConflictException(
          'Payment already exists for this reservation',
        );
      }

      throw error;
    }
  }

  async findAll(page?: number, limit?: number) {
    return this.paymentRepository.find({
      relations: { reservation: true },
      skip:
        page !== undefined && limit !== undefined
          ? (page - 1) * limit
          : undefined,
      take: page !== undefined && limit !== undefined ? limit : undefined,
    });
  }

  async findOne(id: number, requester: Requester) {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: { reservation: { user: true } },
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    if (requester.role !== Role.ADMIN) {
      const owned = await this.paymentRepository.existsBy({
        id,
        reservation: { user: { id: requester.id } },
      });

      if (!owned) {
        throw new ForbiddenException('You do not have access to this payment');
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
      throw new NotFoundException('Payment not found');
    }

    const reservation = payment.reservation;

    if (!reservation) {
      throw new NotFoundException(`Reservation not found`);
    }

    if (updatePaymentDto.paymentMethod !== undefined) {
      payment.paymentMethod = updatePaymentDto.paymentMethod;
    }

    payment.amount = reservation.totalPrice;

    if (updatePaymentDto.paymentStatus !== undefined) {
      payment.paymentStatus = updatePaymentDto.paymentStatus;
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
