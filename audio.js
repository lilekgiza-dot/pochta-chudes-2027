'use strict';

// Local music and the approved crystal-glass recording are embedded so file:// needs no server or network.
class CardAudio {
  constructor() {
    this.enabled = false; // Background music is opt-in.
    this.muted = false; // Effects are allowed until the user explicitly turns sound off.
    this.context = null;
    this.master = null;
    this.background = null;
    this.effect = null;
    this.voices = new Set();
    this.buffers = {background: null, christmasBell: null};
    this.effectLoads = new Map();
    this.offset = 0;
    this.session = 0;
    this.effectRequest = 0;
    this.loadPromise = null;
    this.onError = null;
    this.backgroundVolume = 0.25;
    this.readingVolume = 0.12;
    this.fadeInDuration = 3;
    this.readingFadeDuration = 1.5;
    this.reading = false;
    this.effectsEnabled = true;
    this.duckVolume = 0.055;
    this.effectSettings = {
      envelope: {buffer: 'christmasBell', volume: 0.30, duration: 4, tail: 0.4},
      ornament: {buffer: 'christmasBell', volume: 0.16, duration: 1.6, tail: 0.8},
      letter: {buffer: 'christmasBell', volume: 0.30, duration: 4, tail: 0.4}
    };
  }

  ensureContext() {
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) throw new Error('Web Audio is unavailable');
      this.context = new Context();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);
    }
    return this.context;
  }

  async decode(key) {
    const value = window.CARD_AUDIO?.[key];
    if (!value) throw new Error('Local audio asset is missing');
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return this.ensureContext().decodeAudioData(bytes.buffer);
  }

  load() {
    if (!this.loadPromise) {
      this.loadPromise = this.decode('background').then(buffer => {
        this.buffers.background = buffer;
        return this.buffers;
      });
    }
    return this.loadPromise;
  }

  loadEffect(key) {
    if (!this.effectLoads.has(key)) {
      this.effectLoads.set(key, this.decode(key).then(buffer => {
        this.buffers[key] = buffer;
        return buffer;
      }));
    }
    return this.effectLoads.get(key);
  }

  hold(param, at) {
    if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(at);
    else {
      const value = param.value;
      param.cancelScheduledValues(at);
      param.setValueAtTime(value, at);
    }
  }

  ramp(param, value, duration, at = this.context.currentTime) {
    this.hold(param, at);
    param.linearRampToValueAtTime(value, at + duration);
  }

  track(source, gain, kind, start, end = Infinity) {
    const voice = {source, gain, kind, start, end, stopped: false};
    source.connect(gain);
    gain.connect(this.master);
    this.voices.add(voice);
    source.onended = () => {
      this.voices.delete(voice);
      source.disconnect();
      gain.disconnect();
      if (this.background === voice) this.background = null;
      if (this.effect === voice) this.effect = null;
    };
    return voice;
  }

  stopVoice(voice, fade = 0.025) {
    if (!voice) return this.context.currentTime;
    if (voice.stopped) return voice.stopAt;
    voice.stopped = true;
    const now = this.context.currentTime;
    this.ramp(voice.gain.gain, 0, fade, now);
    voice.stopAt = now + fade + 0.005;
    voice.source.stop(voice.stopAt);
    return voice.stopAt;
  }

  updateBackgroundVolume(duration) {
    if (!this.enabled || !this.background) return;
    const now = this.context.currentTime;
    const gain = this.background.gain.gain;
    const target = this.reading ? this.readingVolume : this.backgroundVolume;
    this.hold(gain, now);
    if (this.effect && !this.effect.stopped && this.effect.end > now) {
      const end = this.effect.end;
      gain.linearRampToValueAtTime(Math.min(this.duckVolume, target), Math.min(now + 0.16, end));
      gain.setValueAtTime(Math.min(this.duckVolume, target), end);
      gain.linearRampToValueAtTime(target, end + 0.95);
    } else {
      gain.linearRampToValueAtTime(target, now + duration);
    }
  }

  startBackground() {
    if (this.background || !this.enabled || this.muted) return;
    const ctx = this.context;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = this.buffers.background;
    source.loop = true;
    gain.gain.value = 0;
    const offset = this.offset % source.buffer.duration;
    this.background = this.track(source, gain, 'background', ctx.currentTime);
    this.background.offset = offset;
    source.start(ctx.currentTime, offset);
    this.updateBackgroundVolume(this.fadeInDuration);
  }

  async setEnabled(on) {
    this.enabled = Boolean(on);
    this.muted = !this.enabled;
    const session = ++this.session;
    if (!on) {
      this.effectRequest++; // Cancel effects still decoding, as well as audible voices.
      if (this.context) {
        const now = this.context.currentTime;
        if (this.background) {
          this.offset = (this.background.offset + Math.max(0, now - this.background.start)) % this.buffers.background.duration;
        }
        this.ramp(this.master.gain, 0, 0.025, now);
        for (const voice of this.voices) this.stopVoice(voice);
        this.background = null;
        this.effect = null;
      }
      return false;
    }
    try {
      const ctx = this.ensureContext();
      // Resume synchronously inside the click/tap, before waiting for decoding.
      await Promise.all([ctx.resume(), this.load()]);
      if (!this.enabled || this.muted || session !== this.session) return false;
      this.ramp(this.master.gain, 1, 0.06);
      this.startBackground();
      return true;
    } catch (error) {
      if (session !== this.session) return false;
      await this.setEnabled(false);
      throw error;
    }
  }

  setReading(reading) {
    const next = Boolean(reading);
    if (next === this.reading) return;
    this.reading = next;
    this.updateBackgroundVolume(this.readingFadeDuration);
  }

  playEffect(event) {
    const settings = this.effectSettings[event];
    if (!settings || !this.effectsEnabled || this.muted) return Promise.resolve(false);
    const request = ++this.effectRequest;
    return this.playEffectReady(event, settings, request).catch(error => {
      if (!this.muted && request === this.effectRequest) {
        this.setEnabled(false);
        if (this.onError) this.onError(error);
      }
      return false;
    });
  }

  async playEffectReady(event, settings, request) {
    const ctx = this.ensureContext();
    const [, buffer] = await Promise.all([ctx.resume(), this.loadEffect(settings.buffer)]);
    if (this.muted || !this.effectsEnabled || request !== this.effectRequest) return false;
    const now = ctx.currentTime;
    // Fade and stop every previous effect before the next source can become audible.
    let previousEnd = now;
    for (const voice of this.voices) {
      if (voice.kind === 'effect') previousEnd = Math.max(previousEnd, this.stopVoice(voice, 0.045));
    }
    const start = Math.max(now + 0.025, previousEnd + 0.01);
    const duration = Math.min(settings.duration, buffer.duration);
    const end = start + duration;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = 0;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(settings.volume, start + 0.045);
    gain.gain.setValueAtTime(settings.volume, end - Math.min(settings.tail, duration / 2));
    gain.gain.exponentialRampToValueAtTime(0.0001, end - 0.02);
    gain.gain.linearRampToValueAtTime(0, end);
    this.effect = this.track(source, gain, 'effect', start, end);
    this.effect.event = event;
    this.ramp(this.master.gain, 1, 0.04);
    this.updateBackgroundVolume(0.16);
    source.start(start, 0, duration);
    return true;
  }
}

const cardSound = new CardAudio();
