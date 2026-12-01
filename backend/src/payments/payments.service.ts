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

  findAll() {
    return `This action returns all payments`;
  }

  findOne(id: number) {
    return `This action returns a #${id} payment`;
  }

  update(id: number, updatePaymentDto: UpdatePaymentDto) {
    return `This action updates a #${id} payment`;
  }

  remove(id: number) {
    return `This action removes a #${id} payment`;
  }
}
