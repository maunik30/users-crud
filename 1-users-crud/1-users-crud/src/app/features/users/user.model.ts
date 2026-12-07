export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
}

/** What the form sends. The server creates the id. */
export type UserInput = Omit<User, 'id'>;
