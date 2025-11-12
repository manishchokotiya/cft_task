import { redisClient } from "../config/redis.js";

export const cacheSet = async (key: string, value: any, ttl = 60) => {
  await redisClient.setex(key, ttl, JSON.stringify(value));
};

export const cacheGet = async (key: string) => {
  const data = await redisClient.get(key);
  if (!data) return null;

  const value = Buffer.isBuffer(data) ? data.toString() : data;
  return JSON.parse(value);
};
