import bcrypt from "bcrypt";
import { randomUUID } from "crypto";

const SALT_ROUNDS = 12;

export const sessionMap = new Map<string, string>();
// Hash a password using bcrypt
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// Verify a password against a hash
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken() {
  return randomUUID();
}

type IUser = {
  email: string;
  createDateTime: Date;
  updatedAt: Date;
  firstName: string;
  lastName: string;
  username: string;
  id: string;
};
