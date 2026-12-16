import mysql, { type Pool } from 'mysql2/promise';
import { env } from '../config/env';

function obrigatoria(nome: string): string {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(`Falta a variável ${nome}: confirma o ficheiro .env`);
  }
  return valor;
}

export function createPool(perfil: 'leitura' | 'dados' = 'leitura'): Pool {
  const prefixo = perfil === 'leitura' ? 'DB' : 'DB_SEED';
  return mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    database: env.db.database,
    user: obrigatoria(`${prefixo}_USER`),
    password: obrigatoria(`${prefixo}_PASSWORD`),
    connectionLimit: 2,
    allowPublicKeyRetrieval: true,
  });
}
