import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReservationExclusionConstraint1796483256547 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    CREATE EXTENSION IF NOT EXISTS btree_gist;
  `);

    await queryRunner.query(`
    ALTER TABLE reservations
    ADD CONSTRAINT reservations_no_overlapping_bookings
    EXCLUDE USING gist (
      room_id WITH =,
      daterange(check_in, check_out, '[)') WITH &&
    )
    WHERE (reservation_status != 'CANCELLED');
  `);

    await queryRunner.query(`
    CREATE INDEX idx_reservations_room_dates
    ON reservations (room_id, check_in, check_out);
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
    DROP INDEX IF EXISTS idx_reservations_room_dates;
  `);

    await queryRunner.query(`
    ALTER TABLE reservations
    DROP CONSTRAINT IF EXISTS reservations_no_overlapping_bookings;
  `);
  }
}
