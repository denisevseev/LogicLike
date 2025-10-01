import postgres from 'postgres';
import type { FastifyRequest } from 'fastify';

const connectionString = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/logiclike';
export const client = postgres(connectionString, { max: 10 });

export function getClientIp(req: FastifyRequest): string {
  const xff = req.headers['x-forwarded-for'] as string | undefined;
  if (xff && typeof xff === 'string') {
    const first = xff.split(',')[0].trim();
    if (first) return first;
  }
  const ip = (req.ip || (req.socket as any)?.remoteAddress || '').toString();
  return ip || '0.0.0.0';
}
export {}
