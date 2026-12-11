import { QueryFailedError } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { isForeignKeyViolation } from './database-errors.js';

function queryError(code: string) {
  return new QueryFailedError(
    'DELETE FROM items WHERE id = $1',
    [1],
    Object.assign(new Error('constraint violation'), { code }),
  );
}

describe('isForeignKeyViolation', () => {
  it.each(['23503', '23001'])('detects PostgreSQL code %s', (code) => {
    expect(isForeignKeyViolation(queryError(code))).toBe(true);
  });

  it('ignores other database errors', () => {
    expect(isForeignKeyViolation(queryError('23505'))).toBe(false);
  });

  it('ignores non-query errors', () => {
    expect(isForeignKeyViolation(new Error('boom'))).toBe(false);
  });
});
