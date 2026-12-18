import { WebSocketServer } from 'ws';

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

const rooms = new Map(); // roomCode -> Set<ws>

wss.on('connection', (ws) => {
  ws.roomCode = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'join' && msg.roomCode) {
      const code = String(msg.roomCode).trim();
      ws.roomCode = code;
      if (!rooms.has(code)) rooms.set(code, new Set());
      rooms.get(code).add(ws);

      const count = rooms.get(code).size;
      for (const client of rooms.get(code)) {
        if (client.readyState === 1) {
          client.send(JSON.stringify({ type: 'room_update', roomCode: code, playerCount: count }));
        }
      }
      return;
    }

    if (ws.roomCode && rooms.has(ws.roomCode)) {
      for (const client of rooms.get(ws.roomCode)) {
        if (client !== ws && client.readyState === 1) {
          client.send(JSON.stringify(msg));
        }
      }
    }
  });

  ws.on('close', () => {
    if (ws.roomCode && rooms.has(ws.roomCode)) {
      rooms.get(ws.roomCode).delete(ws);
      if (rooms.get(ws.roomCode).size === 0) {
        rooms.delete(ws.roomCode);
      }
    }
  });
});

console.log(`Light Wars AR WebSocket server running on port ${PORT}`);
