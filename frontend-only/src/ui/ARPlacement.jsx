import React from 'react';
import { Scan, Target } from 'lucide-react';

export function ARPlacement({ status, surfaceDetected, onPlace }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 20px 36px',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          alignSelf: 'center',
          background: 'rgba(7, 9, 14, 0.82)',
          border: '1px solid rgba(0, 240, 255, 0.35)',
          borderRadius: 12,
          padding: '10px 16px',
          textAlign: 'center',
          pointerEvents: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontWeight: 700, color: '#00f0ff' }}>
          <Scan size={18} />
          {status === 'scanning' ? 'Initializing AR Session...' : 'Scan Horizontal Surface'}
        </div>
        <div style={{ fontSize: '0.78rem', color: '#8b9bb4', marginTop: 4 }}>
          {surfaceDetected
            ? 'Surface locked! Tap Place Arena to spawn drones.'
            : 'Move your phone slowly over the floor or table.'}
        </div>
      </div>

      {status === 'placing' && (
        <div style={{ alignSelf: 'center', width: '100%', maxWidth: 320, pointerEvents: 'auto' }}>
          <button className="btn btn-primary" onClick={onPlace}>
            <Target size={18} />
            {surfaceDetected ? 'Place Arena Here' : 'Place Arena Ahead'}
          </button>
        </div>
      )}
    </div>
  );
}
