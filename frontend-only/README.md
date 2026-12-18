# LIGHT WARS AR — Frontend-Only WebAR Laser Tag

A mobile-first, browser-based AR laser-tag game built with **React**, **Vite**, **Three.js**, **WebXR Device API**, **Web Audio API**, and **LocalStorage**. Runs 100% locally in the browser with no backend.

## Gameplay Modes

1. **Mode A — True WebXR AR (`true-ar`)**: Uses `immersive-ar`, horizontal surface hit-testing with a placement reticle, and world-space drone anchoring.
2. **Mode B — Camera Overlay (`camera-overlay`)**: Uses rear-facing `getUserMedia` camera feed with 3D drones and touch-drag aiming (for iPhone/iOS or browsers without WebXR).
3. **Mode C — Standard 3D Arena (`standard-3d`)**: Full virtual 3D sci-fi arena with touch/mouse aiming and no camera permission required.

## Commands

```bash
cd frontend-only
npm install
npm run dev
npm run build
```

## Mobile Testing Notes

- **HTTPS Required**: WebXR (`immersive-ar`) and `getUserMedia` require HTTPS (or `localhost`).
- **Android**: Use Chrome on an ARCore-compatible device for Mode A (True AR).
- **iPhone / iOS**: iOS Safari/WebKit does not natively support WebXR `immersive-ar`; use Mode B (Camera Overlay) or Mode C (Standard 3D).
