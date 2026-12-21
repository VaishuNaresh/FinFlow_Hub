import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import redisClient from "../config/redis.js";

const storeFor = (prefix) =>
  redisClient
    ? new RedisStore({
        sendCommand: (...args) => redisClient.call(...args),
        prefix: `rl:${prefix}:`,
      })
    : undefined;

const commonOptions = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
};

export const apiLimiter = rateLimit({
  ...commonOptions,
  limit: 300,
  message: { message: "Too many requests. Please try again later." },
  store: storeFor("api"),
});

export const authLimiter = rateLimit({
  ...commonOptions,
  limit: 20,
  message: {
    message: "Too many authentication attempts. Please try again later.",
  },
  store: storeFor("auth"),
});

export const refreshLimiter = rateLimit({
  ...commonOptions,
  limit: 60,
  message: { message: "Too many requests. Please try again later." },
  store: storeFor("refresh"),
});
