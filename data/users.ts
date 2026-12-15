import raw from './users.json';
import type { User } from '../models/User';

export const users = raw as Record<keyof typeof raw, User>;
