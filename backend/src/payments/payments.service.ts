import { Injectable, NotFoundException } from "@nestjs/common";
import { CreatePaymentDto } from "./dto/create-payment.dto.js";
import { UpdatePaymentDto } from "./dto/update-payment.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Payment } from "./entities/payment.entity.js";
import { Reservation } from "../reservations/entities/reservation.entity.js";

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,

    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  async create(createPaymentDto: CreatePaymentDto) {
    const reservation = await this.reservationRepository.findOneBy({
      id: createPaymentDto.reservationId,
    });

    if (!reservation) {
      throw new NotFoundException(`Reservation not found`);
    }

    const payment = this.paymentRepository.create({
      amount: reservation.total_price,
      payment_method: createPaymentDto.paymentMethod,
      reservation,
    });

    const savedPayment = await this.paymentRepository.save(payment);

    return savedPayment;
  }

  async findAll() {
    return this.paymentRepository.find();
  }

  async findOne(id: number) {
    const payment = await this.paymentRepository.findOneBy({ id: id });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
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
