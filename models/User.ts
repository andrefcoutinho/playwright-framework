export type Role = 'admin' | 'viewer' | 'guest';

export interface User {
  username: string;
  password: string;
  role: Role;
  name: string;
}

export type Credentials = Pick<User, 'username' | 'password'>;
