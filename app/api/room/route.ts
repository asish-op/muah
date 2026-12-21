import { randomUUID } from 'node:crypto';
type Message = {
  from: string;
  kind: 'offer' | 'answer' | 'ice' | 'shoot';
  body: unknown;
};
type Peer = {
  last: number;
  queue: Message[];
};
const rooms = new Map<string, Map<string, Peer>>();
const reply = (data: unknown, status = 200) => Response.json(data, {
  status,
  headers: {
    'Cache-Control': 'no-store'
  }
});
export async function POST(req: Request) {
  if (process.env.NEXT_PUBLIC_ROOMS !== '1') return reply({
    error: 'Rooms are disabled.'
  }, 503);
  if (!req.headers.get('content-type')?.startsWith('application/json') || Number(req.headers.get('content-length')) > 48000) return reply({}, 400);
  const now = Date.now();
  for (const [key, room] of rooms) {
    for (const [id, p] of room) if (now - p.last > 30000) room.delete(id);
    if (!room.size) rooms.delete(key);
  }
  const data = await req.json().catch(() => null);
  if (!data) return reply({}, 400);
  const {
    key,
    id,
    kind,
    body,
    to
  } = data;
  if (kind === 'create') {
    if (rooms.size >= 100) return reply({
      error: 'Rooms are busy. Try later.'
    }, 429);
    const key = randomUUID(),
      id = randomUUID();
    rooms.set(key, new Map([[id, {
      last: now,
      queue: []
    }]]));
    return reply({
      key,
      id
    });
  }
  const room = rooms.get(key);
  if (!room) return reply({
    error: 'Room expired. Ask for a new link.'
  }, 404);
  if (kind === 'join') {
    if (room.size >= 4) return reply({
      error: 'The room is full.'
    }, 409);
    const id = randomUUID();
    room.set(id, {
      last: now,
      queue: []
    });
    return reply({
      key,
      id
    });
  }
  const me = room.get(id);
  if (!me) return reply({
    error: 'Session expired.'
  }, 403);
  me.last = now;
  if (kind === 'leave') {
    room.delete(id);
    return reply({});
  }
  if (kind === 'poll') return reply({
    peers: Array.from(room.keys()).filter(v => v !== id),
    events: me.queue.splice(0),
    now
  });
  if (!['offer', 'answer', 'ice', 'shoot'].includes(kind)) return reply({}, 400);
  for (const [other, p] of room) if ((kind === 'shoot' && other !== id || other === to) && p.queue.length < 96) p.queue.push({
    kind,
    from: id,
    body: kind === 'shoot' ? now + 4000 : body
  });
  return reply({
    now
  });
}
