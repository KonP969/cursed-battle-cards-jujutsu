/**
 * Sound Effects Manager using Web Audio API
 * @module SoundManager
 */

/**
 * Sound effect manager class
 */
class SoundManager {
  constructor() {
    this.audioContext = null;
    this.sounds = new Map();
    this.initialized = false;
    this.masterVolume = 0.5;
  }

  /**
   * Initializes the Web Audio API context
   * @returns {Promise<void>}
   */
  async initialize() {
    if (this.initialized) return;

    try {
      // Create AudioContext
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Resume context if suspended (Chrome autoplay policy)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      // Preload battle sound effects
      await this.preloadSounds();
      
      this.initialized = true;
      console.log('🎵 Sound Manager initialized successfully');
    } catch (error) {
      console.warn('⚠️ Sound Manager failed to initialize:', error);
      this.initialized = false;
    }
  }

  /**
   * Preloads all battle sound effects
   * @returns {Promise<void>}
   */
  async preloadSounds() {
    const soundEffects = [
      { name: 'punch', frequency: 150, type: 'punch' },
      { name: 'slash', frequency: 300, type: 'slash' },
      { name: 'whoosh', frequency: 200, type: 'whoosh' },
      { name: 'kanji-boom', frequency: 100, type: 'boom' }
    ];

    for (const sfx of soundEffects) {
      try {
        const audioBuffer = this.generateSound(sfx.frequency, sfx.type);
        this.sounds.set(sfx.name, audioBuffer);
      } catch (error) {
        console.warn(`Failed to generate sound ${sfx.name}:`, error);
      }
    }
  }

  /**
   * Generates synthetic sound effects using Web Audio API
   * @param {number} frequency - Base frequency
   * @param {string} type - Sound type
   * @returns {AudioBuffer} Generated audio buffer
   */
  generateSound(frequency, type) {
    const duration = 0.3; // 300ms
    const sampleRate = this.audioContext.sampleRate;
    const frameCount = duration * sampleRate;
    const audioBuffer = this.audioContext.createBuffer(1, frameCount, sampleRate);
    const channelData = audioBuffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      const t = i / sampleRate;
      let sample = 0;

      switch (type) {
        case 'punch':
          // Low frequency punch with decay
          sample = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 8);
          break;
          
        case 'slash':
          // Sharp slash with noise
          sample = (Math.random() * 2 - 1) * 0.3 + 
                  Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 15);
          break;
          
        case 'whoosh':
          // Whoosh with frequency sweep
          const sweepFreq = frequency + (frequency * 2 * t);
          sample = Math.sin(2 * Math.PI * sweepFreq * t) * Math.exp(-t * 5);
          break;
          
        case 'boom':
          // Deep boom with harmonics
          sample = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 3) +
                  Math.sin(2 * Math.PI * frequency * 2 * t) * Math.exp(-t * 6) * 0.5;
          break;
      }

      channelData[i] = sample * 0.3; // Normalize volume
    }

    return audioBuffer;
  }

  /**
   * Plays a sound effect
   * @param {string} soundName - Name of the sound to play
   * @param {number} volume - Volume multiplier (0-1)
   * @returns {Promise<void>}
   */
  async playSound(soundName, volume = 1) {
    if (!this.initialized || !this.audioContext) {
      console.warn('Sound Manager not initialized');
      return;
    }

    const audioBuffer = this.sounds.get(soundName);
    if (!audioBuffer) {
      console.warn(`Sound ${soundName} not found`);
      return;
    }

    try {
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = audioBuffer;
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      gainNode.gain.value = this.masterVolume * volume;
      source.start();
      
    } catch (error) {
      console.warn(`Failed to play sound ${soundName}:`, error);
    }
  }

  /**
   * Plays sound based on battle event type
   * @param {string} eventType - Type of battle event
   * @returns {Promise<void>}
   */
  async playBattleSound(eventType) {
    const soundMap = {
      'attack': 'punch',
      'crit': 'slash',
      'ability': 'kanji-boom',
      'ko': 'whoosh'
    };

    const soundName = soundMap[eventType];
    if (soundName) {
      await this.playSound(soundName);
    }
  }

  /**
   * Sets master volume
   * @param {number} volume - Volume level (0-1)
   */
  setMasterVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Mutes all sounds
   */
  mute() {
    this.setMasterVolume(0);
  }

  /**
   * Unmutes sounds
   */
  unmute() {
    this.setMasterVolume(0.5);
  }
}

// Export singleton instance
export const soundManager = new SoundManager();