import qa from './qa.json';
import uat from './uat.json';

export interface EnvConfig {
  name: string;
  baseUrl: string;
  user: { username: string; password: string; name: string };
  db: { host: string; port: number; database: string };
  timeoutMs: number;
}

const envs: Record<string, EnvConfig> = { qa, uat };
const name = process.env.TEST_ENV ?? 'qa';
const chosen = envs[name];

if (!chosen) {
  throw new Error(`TEST_ENV desconhecido: "${name}". Valores válidos: ${Object.keys(envs).join(', ')}`);
}

export const env: EnvConfig = chosen;
