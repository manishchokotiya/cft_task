import { Request, Response } from "express";
import { AppDataSource } from "../config/db.js";
import { User } from "../entities/user.js";
import bcrypt from "bcryptjs";
import { generateToken, verifyToken } from "../utils/jwt.js";
import { redisClient } from "../config/redis.js";
import { z } from "zod";

const userRepo = AppDataSource.getRepository(User);

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const register = async (req: Request, res: Response) => {
  const parse = schema.safeParse(req.body);
  if (!parse.success) return res.status(400).json(parse.error.errors);

  const { email, password } = parse.data;
  const hashed = await bcrypt.hash(password, 10);
  const user = userRepo.create({ email, password: hashed });
  await userRepo.save(user);
  res.status(201).json({ message: "User registered successfully" });
};

export const login = async (req: Request, res: Response) => {
  const parse = schema.safeParse(req.body);
  if (!parse.success) return res.status(400).json(parse.error.errors);

  const { email, password } = parse.data;
  const user = await userRepo.findOne({ where: { email } });
  if (!user) return res.status(404).json({ message: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: "Invalid credentials" });

  const sessionId = `session-${Date.now()}`;
  user.currentSessionId = sessionId;
  await userRepo.save(user);

  await redisClient.set(`user:${user.id}:session`, sessionId);

  const token = generateToken({ id: user.id });
  res.cookie("token", token, { httpOnly: true, sameSite: "strict" });

  res.json({ message: "Login successful" });
};

export const logout = async (req: Request, res: Response) => {
  const token = req.cookies.token;
  if (!token) return res.sendStatus(401);

  const decoded: any = verifyToken(token);
  await redisClient.del(`user:${decoded.id}:session`);

  const user = await userRepo.findOne({ where: { id: decoded.id } });
  if (user) {
    user.currentSessionId = null;
    await userRepo.save(user);
  }

  res.clearCookie("token");
  res.json({ message: "Logged out" });
};
