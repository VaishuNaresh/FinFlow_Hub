import jwt from "jsonwebtoken";

const getUserId = (user) => String(user._id || user.id);

export const generateAccessToken = (user) => {
  if (!process.env.ACCESS_TOKEN_SECRET) {
    throw new Error("ACCESS_TOKEN_SECRET is missing from backend .env");
  }

  return jwt.sign(
    {
      id: getUserId(user),
      role: user.role || "USER",
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "15m" }
  );
};

export const generateRefreshToken = (user) => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is missing from backend .env");
  }

  return jwt.sign(
    { id: getUserId(user) },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};
