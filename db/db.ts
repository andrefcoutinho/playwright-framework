import mysql, { type Pool } from 'mysql2/promise';
import { env } from '../config/env';

function obrigatoria(nome: string): string {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(`Falta a variável ${nome}: confirma o ficheiro .env`);
  }
  return valor;
}

export function createPool(): Pool {
  return mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    database: env.db.database,
    user: obrigatoria('DB_USER'),
    password: obrigatoria('DB_PASSWORD'),
    connectionLimit: 2,
    allowPublicKeyRetrieval: true,
  });
}
