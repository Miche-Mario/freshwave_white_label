// /lib/auth.ts
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const JWT_SECRET = process.env.JWT_SECRET!;
if (!JWT_SECRET) throw new Error("Missing JWT_SECRET");

export const signJwt = (payload: object, expiresIn: string | number = "7d") =>
  jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);

export const verifyJwt = (token: string) =>
  jwt.verify(token, JWT_SECRET);

export const hashPassword = async (plain: string) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
};

export const comparePassword = (plain: string, hash: string) =>
  bcrypt.compare(plain, hash);

