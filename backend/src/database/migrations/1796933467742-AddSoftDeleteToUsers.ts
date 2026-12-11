import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSoftDeleteToUsers1796933467742 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE users
      ADD COLUMN deleted_at timestamptz NULL
    `);

    await queryRunner.query(`
      ALTER TABLE users
      DROP CONSTRAINT IF EXISTS "UQ_users_email"
    `);

    await queryRunner.query(`
      ALTER TABLE users
      DROP CONSTRAINT IF EXISTS "UQ_users_phone_number"
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_users_email_active"
      ON users (email)
      WHERE deleted_at IS NULL
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "IDX_users_phone_active"
      ON users (phone_number)
      WHERE deleted_at IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_email_active"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_phone_active"`);

    await queryRunner.query(`
      ALTER TABLE users DROP COLUMN deleted_at
    `);
  }
}
