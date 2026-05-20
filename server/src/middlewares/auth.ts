import jwt from "jsonwebtoken";

export const getUser = (token: string) => {
  try {
    if (!token) return null;

    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    );

    return verified;
  } catch {
    return null;
  }
};