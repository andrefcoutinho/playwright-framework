import type { RowDataPacket } from 'mysql2/promise';
import { test, expect } from '../../fixtures/test';
import { createPool } from '../../db/db';

interface OrderRow extends RowDataPacket {
  id: number;
  status: string;
  total: string;
  email: string;
}

test.describe('Base de dados', () => {
  test('a encomenda 1043 existe, com o email do dono', async () => {
    const pool = createPool();
    try {
      const [rows] = await pool.query<OrderRow[]>(
        `SELECT o.id, o.status, o.total, u.email
           FROM orders o
           JOIN users u ON u.id = o.user_id
          WHERE o.id = ?`,
        [1043],
      );

      expect(rows).toHaveLength(1);
      expect(rows[0].status).toBe('PAID');
      expect(Number(rows[0].total)).toBe(19.9);
      expect(rows[0].email).toBe('ana@loja.pt');
    } finally {
      await pool.end();
    }
  });
});
