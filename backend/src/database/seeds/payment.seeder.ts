import type { EntityManager } from 'typeorm';
import { Payment } from '../../payments/entities/payment.entity.js';
import { PaymentMethod } from '../../payments/enums/payment-method.enum.js';
import { PaymentStatus } from '../../payments/enums/payment-status.enum.js';
import { ReservationStatus } from '../../reservations/enums/reservation-status.enum.js';
import type { Reservation } from '../../reservations/entities/reservation.entity.js';

const methodByReservationStatus: Record<ReservationStatus, PaymentMethod> = {
  [ReservationStatus.PENDING]: PaymentMethod.CREDIT_CARD,
  [ReservationStatus.CONFIRMED]: PaymentMethod.BANK_TRANSFER,
  [ReservationStatus.CANCELLED]: PaymentMethod.DEBIT_CARD,
};

const statusByReservationStatus: Record<ReservationStatus, PaymentStatus> = {
  [ReservationStatus.PENDING]: PaymentStatus.PENDING,
  [ReservationStatus.CONFIRMED]: PaymentStatus.COMPLETED,
  [ReservationStatus.CANCELLED]: PaymentStatus.FAILED,
};

export async function seedPayments(
  manager: EntityManager,
  reservations: Reservation[],
): Promise<Payment[]> {
  const seeded: Payment[] = [];

  for (const [index, reservation] of reservations.entries()) {
    let payment = await manager.findOne(Payment, {
      where: { reservation: { id: reservation.id } },
    });

    if (!payment) {
      const reservationStatus = reservation.reservationStatus;

      payment = manager.create(Payment, {
        amount: Number(reservation.totalPrice),
        paymentStatus: statusByReservationStatus[reservationStatus],
        paymentMethod:
          index % 2 === 0
            ? methodByReservationStatus[reservationStatus]
            : PaymentMethod.CREDIT_CARD,
        reservation,
      });
    }

    seeded.push(await manager.save(payment));
  }

  return seeded;
}
