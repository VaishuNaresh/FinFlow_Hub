import jwt from "jsonwebtoken";

const TOKEN_OPTIONS = {
  algorithm: "HS256",
  issuer: "finflow-hub",
  audience: "finflow-hub-client",
};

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
    { ...TOKEN_OPTIONS, expiresIn: "15m" }
  );
};

export const generateRefreshToken = (user) => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is missing from backend .env");
  }

  return jwt.sign({ id: getUserId(user) }, process.env.JWT_REFRESH_SECRET, {
    ...TOKEN_OPTIONS,
    expiresIn: "7d",
  });
};

export const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, {
    algorithms: [TOKEN_OPTIONS.algorithm],
    issuer: TOKEN_OPTIONS.issuer,
    audience: TOKEN_OPTIONS.audience,
  });

export const verifyRefreshToken = (token) =>
  jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
    algorithms: [TOKEN_OPTIONS.algorithm],
    issuer: TOKEN_OPTIONS.issuer,
    audience: TOKEN_OPTIONS.audience,
  });
