import { QueryFailedError } from 'typeorm';

const FOREIGN_KEY_VIOLATION = '23503';
const RESTRICT_VIOLATION = '23001';

export function isForeignKeyViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }

  const code = (error.driverError as { code?: string } | undefined)?.code;

  return code === FOREIGN_KEY_VIOLATION || code === RESTRICT_VIOLATION;
}
