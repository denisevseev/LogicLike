import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { z } from 'zod';
import dotenv from 'dotenv';
import { client, getClientIp } from './lib/db.js';

dotenv.config();

const app = Fastify({ logger: true });
app.register(cors, { origin: true });
app.register(helmet, { contentSecurityPolicy: false });

app.get('/health', async () => ({ ok: true }));

app.get('/ideas', async (req, reply) => {
  const clientIp = getClientIp(req);

  const ideasRes = await client`
    SELECT i.id, i.title, i.description, COALESCE(COUNT(v.idea_id), 0)::int AS votes
    FROM ideas i
    LEFT JOIN votes v ON v.idea_id = i.id
    GROUP BY i.id
    ORDER BY votes DESC, i.id ASC
  `;

  const votedRes = await client`
    SELECT idea_id
    FROM votes
    WHERE ip = ${clientIp}
  `;
  const votedSet = new Set<number>(votedRes.map((r: any) => Number(r.idea_id)));

  const result = ideasRes.map((r: any) => ({
    id: Number(r.id),
    title: String(r.title),
    description: String(r.description),
    votes: Number(r.votes),
    canVote: !votedSet.has(Number(r.id)),
  }));

  return reply.send(result);
});

app.post('/ideas/:id/vote', async (req, reply) => {
  const paramsSchema = z.object({ id: z.string().regex(/^\d+$/) });
  const { id } = paramsSchema.parse(req.params as any);
  const ideaId = Number(id);
  const clientIp = getClientIp(req);

  const result = await client.begin(async (tx) => {
    const existsIdea = await tx`SELECT 1 FROM ideas WHERE id = ${ideaId} LIMIT 1`;
    if (existsIdea.length === 0) {
      return { status: 404, body: { error: 'Idea not found' } };
    }

    const existingVote = await tx`
      SELECT 1 FROM votes WHERE idea_id = ${ideaId} AND ip = ${clientIp} LIMIT 1
    `;
    if (existingVote.length > 0) {
      return { status: 409, body: { error: 'Already voted for this idea from this IP' } };
    }

    const totalVotes = await tx`
      SELECT COUNT(*)::int AS c FROM votes WHERE ip = ${clientIp}
    `;
    const c = Number((totalVotes[0] as any).c ?? 0);
    if (c >= 10) {
      return { status: 409, body: { error: 'Vote limit reached for this IP' } };
    }

    await tx`INSERT INTO votes (idea_id, ip) VALUES (${ideaId}, ${clientIp})`;
    return { status: 201, body: { ok: true } };
  });

  return reply.code(result.status).send(result.body);
});

const port = Number(process.env.PORT || 3001);
app.listen({ port, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
