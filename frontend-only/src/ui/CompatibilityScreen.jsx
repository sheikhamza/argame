import React from 'react';
import { ArrowLeft, Camera, Box, Scan, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export function CompatibilityScreen({ capabilities, errorMessage, onSelectMode, onBack }) {
  if (!capabilities) {
    return (
      <div className="screen-container">
        <div className="card-panel" style={{ textAlign: 'center' }}>
          <p style={{ color: '#00f0ff', fontWeight: 700 }}>Scanning Device Capabilities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container">
      <div className="card-panel">
        <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Select Gameplay Mode
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: '0.82rem', color: '#8b9bb4' }}>
          Device capabilities detected. Choose how you want to play:
        </p>

        {errorMessage && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 12px',
              borderRadius: 10,
              background: 'rgba(255, 42, 75, 0.14)',
              border: '1px solid rgba(255, 42, 75, 0.4)',
              color: '#ff9aa9',
              fontSize: '0.8rem',
            }}
          >
            {errorMessage}
          </div>
        )}

        <div className="stack-md">
          {/* MODE A: TRUE AR */}
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.35)',
              border: capabilities.supportsImmersiveAR
                ? '1px solid rgba(0, 255, 136, 0.4)'
                : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Scan size={16} color="#00f0ff" /> Mode A: True WebXR AR
              </span>
              {capabilities.supportsImmersiveAR ? (
                <span className="badge badge-ok">
                  <CheckCircle2 size={12} /> Supported
                </span>
              ) : (
                <span className="badge badge-err">
                  <XCircle size={12} /> Unavailable
                </span>
              )}
            </div>
            <p style={{ margin: '0 0 10px', fontSize: '0.78rem', color: '#8b9bb4' }}>
              {capabilities.supportsImmersiveAR
                ? 'Real surface detection, world tracking, and physical-space drone placement.'
                : capabilities.arReason}
            </p>
            <button
              className="btn btn-primary"
              disabled={!capabilities.supportsImmersiveAR}
              onClick={() => onSelectMode('true-ar')}
            >
              Start True AR
            </button>
          </div>

          {/* MODE B: CAMERA OVERLAY */}
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.35)',
              border: capabilities.hasCameraAPI
                ? '1px solid rgba(0, 240, 255, 0.3)'
                : '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Camera size={16} color="#ffb800" /> Mode B: Camera Overlay
              </span>
              {capabilities.hasCameraAPI && capabilities.isSecureContext ? (
                <span className="badge badge-warn">
                  <AlertTriangle size={12} /> Fallback
                </span>
              ) : (
                <span className="badge badge-err">
                  <XCircle size={12} /> Unavailable
                </span>
              )}
            </div>
            <p style={{ margin: '0 0 10px', fontSize: '0.78rem', color: '#8b9bb4' }}>
              Uses rear camera feed with 3D drones and touch-drag aiming. Ideal for iPhone/iOS. Does not use world tracking.
            </p>
            <button
              className="btn btn-secondary"
              disabled={!capabilities.hasCameraAPI || !capabilities.isSecureContext}
              onClick={() => onSelectMode('camera-overlay')}
            >
              Start Camera Overlay
            </button>
          </div>

          {/* MODE C: STANDARD 3D */}
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.35)',
              border: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Box size={16} color="#00f0ff" /> Mode C: Standard 3D Arena
              </span>
              <span className="badge badge-ok">Always Ready</span>
            </div>
            <p style={{ margin: '0 0 10px', fontSize: '0.78rem', color: '#8b9bb4' }}>
              Full virtual 3D sci-fi arena with touch/mouse aiming. No camera permission required.
            </p>
            <button className="btn btn-ghost" onClick={() => onSelectMode('standard-3d')}>
              Start Standard 3D
            </button>
          </div>
        </div>

        <button className="btn btn-secondary" style={{ marginTop: 14 }} onClick={onBack}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>
    </div>
  );
}
