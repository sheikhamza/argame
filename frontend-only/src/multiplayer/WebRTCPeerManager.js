/**
 * 100% Frontend-Only Peer-to-Peer WebRTC DataChannel manager.
 * Connects two phones on the same Wi-Fi (or internet) without any backend server
 * using manual Offer / Answer exchange.
 */
export class WebRTCPeerManager {
  constructor() {
    this.pc = null;
    this.dc = null;
    this.connected = false;
    this.onMessage = null;
    this.onStateChange = null;
  }

  _createPeer() {
    this.pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    this.pc.onconnectionstatechange = () => {
      const state = this.pc?.connectionState;
      if (state === 'connected') {
        this.connected = true;
      }
      if (typeof this.onStateChange === 'function') {
        this.onStateChange(state);
      }
    };

    this.pc.oniceconnectionstatechange = () => {
      const iceState = this.pc?.iceConnectionState;
      if (iceState === 'connected' || iceState === 'completed') {
        this.connected = true;
        if (typeof this.onStateChange === 'function') {
          this.onStateChange('connected');
        }
      }
    };
  }

  _waitForIceGatheringComplete() {
    return new Promise((resolve) => {
      if (!this.pc || this.pc.iceGatheringState === 'complete') {
        resolve();
        return;
      }
      const check = () => {
        if (this.pc?.iceGatheringState === 'complete') {
          this.pc.removeEventListener('icegatheringstatechange', check);
          resolve();
        }
      };
      this.pc.addEventListener('icegatheringstatechange', check);
      setTimeout(resolve, 2500);
    });
  }

  _setupDataChannel(dc) {
    this.dc = dc;
    this.dc.onopen = () => {
      this.connected = true;
      if (typeof this.onStateChange === 'function') {
        this.onStateChange('connected');
      }
    };
    this.dc.onclose = () => {
      this.connected = false;
      if (typeof this.onStateChange === 'function') {
        this.onStateChange('disconnected');
      }
    };
    this.dc.onmessage = (e) => {
      if (typeof this.onMessage === 'function') {
        try {
          this.onMessage(JSON.parse(e.data));
        } catch {
          // Ignore malformed message
        }
      }
    };
  }

  async createOfferCode() {
    this.close();
    this._createPeer();
    const dc = this.pc.createDataChannel('lightwars-p2p');
    this._setupDataChannel(dc);

    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    await this._waitForIceGatheringComplete();

    return btoa(JSON.stringify(this.pc.localDescription));
  }

  async acceptOfferAndCreateAnswer(offerCode) {
    this.close();
    this._createPeer();
    this.pc.ondatachannel = (e) => {
      this._setupDataChannel(e.channel);
    };

    const clean = offerCode.replace(/\s+/g, '');
    const offerDesc = JSON.parse(atob(clean));
    await this.pc.setRemoteDescription(offerDesc);
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await this._waitForIceGatheringComplete();

    return btoa(JSON.stringify(this.pc.localDescription));
  }

  async acceptAnswer(answerCode) {
    if (!this.pc) throw new Error('No active offer.');
    const clean = answerCode.replace(/\s+/g, '');
    const answerDesc = JSON.parse(atob(clean));
    await this.pc.setRemoteDescription(answerDesc);
    if (this.dc?.readyState === 'open' || this.pc.connectionState === 'connected') {
      this.connected = true;
      if (typeof this.onStateChange === 'function') {
        this.onStateChange('connected');
      }
    }
  }

  send(payload) {
    if (this.dc && this.dc.readyState === 'open') {
      this.dc.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  close() {
    if (this.dc) {
      this.dc.close();
      this.dc = null;
    }
    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }
    this.connected = false;
  }
}

export const webrtcPeer = new WebRTCPeerManager();
