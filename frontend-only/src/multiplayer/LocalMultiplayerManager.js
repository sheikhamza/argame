import { webrtcPeer } from './WebRTCPeerManager';

const MP_STORAGE_KEY = 'light_wars_ar_mp_room_v1';

/**
 * 100% Frontend-only Multiplayer using BroadcastChannel + localStorage cache.
 * Supports:
 * 1. Multi-Tab / Same-Browser Live Room Sync (via BroadcastChannel + localStorage)
 * 2. Pass & Play 2-Player Versus on a single mobile device
 */
export class LocalMultiplayerManager {
  constructor() {
    this.channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('light_wars_ar_mp') : null;
    this.roomCode = null;
    this.playerId = `P-${Math.floor(1000 + Math.random() * 9000)}`;
    this.playerName = 'Player 1';
    this.onRoomUpdate = null;
    this.onHitReceived = null;
    this.onOpponentTransform = null;
    this.ws = null;

    webrtcPeer.onMessage = (data) => {
      if (data?.type === 'hit' && typeof this.onHitReceived === 'function') {
        this.onHitReceived(data.damage || 20);
      } else if (data?.type === 'transform' && typeof this.onOpponentTransform === 'function') {
        this.onOpponentTransform(data);
      }
    };

    if (this.channel) {
      this.channel.onmessage = (event) => {
        if (event.data?.type === 'hit' && event.data?.roomCode === this.roomCode) {
          if (event.data.targetId === this.playerId && typeof this.onHitReceived === 'function') {
            this.onHitReceived(event.data.damage || 20);
          }
          return;
        }
        if (event.data?.type === 'transform' && event.data?.roomCode === this.roomCode) {
          if (event.data.senderId !== this.playerId && typeof this.onOpponentTransform === 'function') {
            this.onOpponentTransform(event.data);
          }
          return;
        }
        if (event.data?.roomCode === this.roomCode && typeof this.onRoomUpdate === 'function') {
          this.onRoomUpdate(event.data.room);
        }
      };
    }

    window.addEventListener('storage', (e) => {
      if (e.key === MP_STORAGE_KEY && e.newValue && typeof this.onRoomUpdate === 'function') {
        try {
          const room = JSON.parse(e.newValue);
          if (room.roomCode === this.roomCode) {
            this.onRoomUpdate(room);
          }
        } catch {
          // Ignore malformed storage
        }
      }
    });
  }

  _loadRoom() {
    try {
      const raw = window.localStorage.getItem(MP_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _saveAndBroadcast(room) {
    try {
      window.localStorage.setItem(MP_STORAGE_KEY, JSON.stringify(room));
    } catch {
      // Ignore storage quota errors
    }
    if (this.channel) {
      this.channel.postMessage({ roomCode: room.roomCode, room });
    }
    if (typeof this.onRoomUpdate === 'function') {
      this.onRoomUpdate(room);
    }
  }

  createRoom(playerName = 'Player 1') {
    this.playerName = playerName;
    this.roomCode = String(Math.floor(1000 + Math.random() * 9000));
    const room = {
      roomCode: this.roomCode,
      createdAt: Date.now(),
      players: {
        [this.playerId]: {
          id: this.playerId,
          name: playerName,
          score: 0,
          wave: 1,
          health: 100,
          status: 'ready',
        },
      },
    };
    this._saveAndBroadcast(room);
    return room;
  }

  joinRoom(roomCode, playerName = 'Player 2') {
    this.roomCode = roomCode.trim();
    this.playerName = playerName;
    const existing = this._loadRoom();
    const room =
      existing && existing.roomCode === this.roomCode
        ? existing
        : {
            roomCode: this.roomCode,
            createdAt: Date.now(),
            players: {},
          };

    room.players[this.playerId] = {
      id: this.playerId,
      name: playerName,
      score: 0,
      wave: 1,
      health: 100,
      status: 'ready',
    };
    this._saveAndBroadcast(room);
    return room;
  }

  updateMyState({ score, wave, health, status }) {
    if (!this.roomCode) return;
    const room = this._loadRoom();
    if (!room || room.roomCode !== this.roomCode) return;

    room.players[this.playerId] = {
      id: this.playerId,
      name: this.playerName,
      score,
      wave,
      health,
      status,
    };
    this._saveAndBroadcast(room);
  }

  connectWebSocket(wsUrl, roomCode) {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.roomCode = String(roomCode).trim();
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'join', roomCode: this.roomCode }));
        resolve(true);
      };
      ws.onerror = () => reject(new Error('WebSocket connection failed'));
      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data?.type === 'hit' && typeof this.onHitReceived === 'function') {
            this.onHitReceived(data.damage || 20);
          } else if (data?.type === 'transform' && typeof this.onOpponentTransform === 'function') {
            this.onOpponentTransform(data);
          }
        } catch {
          // Ignore
        }
      };
    });
  }

  sendHit(damage = 20) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify({ type: 'hit', damage }));
    }
    if (webrtcPeer.connected) {
      webrtcPeer.send({ type: 'hit', damage });
    }
    if (!this.roomCode || !this.channel) return;
    const room = this._loadRoom();
    if (!room) return;
    const opponent = Object.values(room.players || {}).find((p) => p.id !== this.playerId);
    if (!opponent) return;
    this.channel.postMessage({
      type: 'hit',
      roomCode: this.roomCode,
      targetId: opponent.id,
      damage,
    });
  }

  sendTransform({ yaw, pitch }) {
    if (this.ws && this.ws.readyState === 1) {
      this.ws.send(JSON.stringify({ type: 'transform', yaw, pitch }));
    }
    if (webrtcPeer.connected) {
      webrtcPeer.send({ type: 'transform', yaw, pitch });
    }
    if (!this.roomCode || !this.channel) return;
    this.channel.postMessage({
      type: 'transform',
      roomCode: this.roomCode,
      senderId: this.playerId,
      yaw,
      pitch,
    });
  }

  leaveRoom() {
    this.roomCode = null;
  }
}

export const localMP = new LocalMultiplayerManager();
