import '../config/env';
import { PrismaClient } from '@prisma/client';
export const db = new PrismaClient();
