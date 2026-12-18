import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, LogIn, ArrowLeft, Play, Wifi, Copy } from 'lucide-react';
import { localMP } from '../multiplayer/LocalMultiplayerManager';
import { webrtcPeer } from '../multiplayer/WebRTCPeerManager';

export function MultiplayerScreen({ onStartMatch, onBack }) {
  const [playerName, setPlayerName] = useState('Player 1');
  const [joinCode, setJoinCode] = useState('');
  const [room, setRoom] = useState(null);
  const [p2pMode, setP2pMode] = useState(null); // null | 'host' | 'join'
  const [offerCode, setOfferCode] = useState('');
  const [answerCode, setAnswerCode] = useState('');
  const [p2pStatus, setP2pStatus] = useState('idle');

  useEffect(() => {
    localMP.onRoomUpdate = (updatedRoom) => {
      setRoom({ ...updatedRoom });
    };
    webrtcPeer.onStateChange = (state) => {
      setP2pStatus(state);
      if (state === 'connected') {
        localMP.roomCode = 'P2P-WIFI';
      }
    };
    return () => {
      localMP.onRoomUpdate = null;
      webrtcPeer.onStateChange = null;
    };
  }, []);

  const handleCreate = () => {
    const r = localMP.createRoom(playerName || 'Player 1');
    setRoom({ ...r });
  };

  const handleJoin = () => {
    if (!joinCode.trim()) return;
    const r = localMP.joinRoom(joinCode, playerName || 'Player 2');
    setRoom({ ...r });
  };

  const players = room ? Object.values(room.players || {}) : [];

  return (
    <div className="screen-container">
      <div className="card-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Users size={22} color="#00f0ff" />
          <h2 style={{ margin: 0, fontSize: '1.2rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Local Multiplayer
          </h2>
        </div>
        <p style={{ margin: '0 0 16px', fontSize: '0.78rem', color: '#8b9bb4' }}>
          100% Frontend Cache & BroadcastChannel sync (no backend). Open 2 tabs on the same browser to battle live!
        </p>

        {!room ? (
          <div className="stack-md">
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem' }}>
              <span>Your Callsign</span>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={16}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                  background: 'rgba(0,0,0,0.45)',
                  color: '#fff',
                }}
              />
            </label>

            <button className="btn btn-primary" onClick={handleCreate}>
              <PlusCircle size={18} /> Create Room
            </button>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Room Code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                maxLength={6}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(0,0,0,0.45)',
                  color: '#fff',
                }}
              />
              <button className="btn btn-secondary" style={{ width: 'auto' }} onClick={handleJoin}>
                <LogIn size={18} /> Join
              </button>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, marginTop: 4 }}>
              <div style={{ fontSize: '0.78rem', color: '#00f0ff', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wifi size={15} /> 2-Phone P2P (Same Wi-Fi, No Backend)
              </div>
              {!p2pMode && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-ghost"
                    onClick={async () => {
                      setP2pMode('host');
                      setP2pStatus('creating...');
                      const code = await webrtcPeer.createOfferCode();
                      setOfferCode(code);
                      setP2pStatus('waiting for answer');
                    }}
                  >
                    Host P2P
                  </button>
                  <button className="btn btn-ghost" onClick={() => setP2pMode('join')}>
                    Join P2P
                  </button>
                </div>
              )}

              {p2pMode === 'host' && (
                <div className="stack-sm">
                  <div style={{ fontSize: '0.75rem', color: '#8b9bb4' }}>Status: {p2pStatus}</div>
                  {offerCode && (
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigator.clipboard?.writeText(offerCode)}
                    >
                      <Copy size={15} /> Copy Invite Code (Send to Phone 2)
                    </button>
                  )}
                  <input
                    type="text"
                    placeholder="Paste Answer Code from Phone 2"
                    value={answerCode}
                    onChange={(e) => setAnswerCode(e.target.value)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(0,0,0,0.45)',
                      color: '#fff',
                    }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={async () => {
                      try {
                        setP2pStatus('connecting...');
                        await webrtcPeer.acceptAnswer(answerCode);
                      } catch (err) {
                        setP2pStatus(`Error: ${err?.message || 'Invalid Answer Code'}`);
                      }
                    }}
                  >
                    Connect P2P
                  </button>
                  {p2pStatus === 'connected' && (
                    <button className="btn btn-primary" onClick={onStartMatch}>
                      <Play size={18} /> Start 2-Phone Match
                    </button>
                  )}
                </div>
              )}

              {p2pMode === 'join' && (
                <div className="stack-sm">
                  <div style={{ fontSize: '0.75rem', color: '#8b9bb4' }}>Status: {p2pStatus}</div>
                  <input
                    type="text"
                    placeholder="Paste Invite Code from Phone 1"
                    value={offerCode}
                    onChange={(e) => setOfferCode(e.target.value)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.2)',
                      background: 'rgba(0,0,0,0.45)',
                      color: '#fff',
                    }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={async () => {
                      try {
                        setP2pStatus('generating answer...');
                        const ans = await webrtcPeer.acceptOfferAndCreateAnswer(offerCode);
                        setAnswerCode(ans);
                        setP2pStatus('answer ready — send to Phone 1');
                      } catch (err) {
                        setP2pStatus(`Error: ${err?.message || 'Invalid Invite Code'}`);
                      }
                    }}
                  >
                    Generate Answer Code
                  </button>
                  {answerCode && (
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigator.clipboard?.writeText(answerCode)}
                    >
                      <Copy size={15} /> Copy Answer Code (Send to Phone 1)
                    </button>
                  )}
                  {p2pStatus === 'connected' && (
                    <button className="btn btn-primary" onClick={onStartMatch}>
                      <Play size={18} /> Start 2-Phone Match
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="stack-md">
            <div
              style={{
                padding: 12,
                borderRadius: 12,
                background: 'rgba(0, 240, 255, 0.1)',
                border: '1px solid rgba(0, 240, 255, 0.35)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.7rem', color: '#8b9bb4', textTransform: 'uppercase' }}>Room Code</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, letterSpacing: '0.2em', color: '#00f0ff' }}>
                {room.roomCode}
              </div>
            </div>

            <div className="stack-sm">
              {players.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(0,0,0,0.35)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span style={{ fontWeight: 700 }}>{p.name}</span>
                  <span style={{ color: '#00f0ff', fontFamily: 'var(--font-mono)' }}>
                    {p.score} pts • W{p.wave}
                  </span>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" onClick={onStartMatch}>
              <Play size={18} /> Start Match
            </button>
          </div>
        )}

        <button
          className="btn btn-secondary"
          style={{ marginTop: 14 }}
          onClick={() => {
            localMP.leaveRoom();
            onBack();
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>
      </div>
    </div>
  );
}
