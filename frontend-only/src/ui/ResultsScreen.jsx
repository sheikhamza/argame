import React from 'react';
import { Trophy, Skull, RotateCcw, Home } from 'lucide-react';

export function ResultsScreen({ state, onRestart, onExit }) {
  const isVictory = state.status === 'victory';

  return (
    <div className="screen-container">
      <div className="card-panel">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          {isVictory ? <Trophy size={44} color="#00ff88" /> : <Skull size={44} color="#ff2a4b" />}
        </div>
        <h2
          style={{
            margin: '0 0 6px',
            textAlign: 'center',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: isVictory ? '#00ff88' : '#ff2a4b',
          }}
        >
          {isVictory ? 'Sector Cleared' : 'System Offline'}
        </h2>
        <p style={{ margin: '0 0 18px', textAlign: 'center', fontSize: '0.82rem', color: '#8b9bb4' }}>
          {isVictory ? 'All enemy drone waves neutralized.' : 'Your hull integrity reached zero.'}
        </p>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="stat-label">Score</div>
            <div className="stat-value">{state.score}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Wave</div>
            <div className="stat-value">{state.wave}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Destroyed</div>
            <div className="stat-value">{state.enemiesDestroyed}</div>
          </div>
        </div>

        <div className="stack-sm">
          <button className="btn btn-primary" onClick={onRestart}>
            <RotateCcw size={18} /> Play Again
          </button>
          <button className="btn btn-secondary" onClick={onExit}>
            <Home size={18} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
