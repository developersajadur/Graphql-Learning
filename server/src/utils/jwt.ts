import jwt, { SignOptions } from "jsonwebtoken";

export const generateToken = (userId: string) => {
  const options: SignOptions = {
    expiresIn: Number(process.env.JWT_EXPIRES_IN) || 7 * 24 * 60 * 60, // Default to 7 days if not set
  };

  return jwt.sign(
    { userId },
    process.env.JWT_SECRET as string,
    options
  );
};