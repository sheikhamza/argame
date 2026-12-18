import React from 'react';
import { Play, RotateCcw, Home } from 'lucide-react';

export function PauseMenu({ onResume, onRestart, onExit }) {
  return (
    <div className="screen-container">
      <div className="card-panel">
        <h2 style={{ margin: '0 0 18px', textAlign: 'center', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Game Paused
        </h2>
        <div className="stack-sm">
          <button className="btn btn-primary" onClick={onResume}>
            <Play size={18} /> Resume
          </button>
          <button className="btn btn-secondary" onClick={onRestart}>
            <RotateCcw size={18} /> Restart
          </button>
          <button className="btn btn-danger" onClick={onExit}>
            <Home size={18} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
