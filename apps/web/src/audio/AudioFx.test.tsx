import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { audioFx, AudioManager, AUDIO_MUTED_STORAGE_KEY } from './AudioFx';
import { App } from '../App';

describe('Item 6: Procedural Audio Mute Setting Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    audioFx.setMuted(false);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    audioFx.setMuted(false);
    vi.unstubAllGlobals();
  });

  it('initializes as unmuted by default when localStorage is empty', () => {
    audioFx.initMuteFromStorage();
    expect(audioFx.getIsMuted()).toBe(false);
  });

  it('persists isMuted to localStorage on setMuted(true) and setMuted(false)', () => {
    audioFx.setMuted(true);
    expect(audioFx.getIsMuted()).toBe(true);
    expect(localStorage.getItem(AUDIO_MUTED_STORAGE_KEY)).toBe('true');

    audioFx.setMuted(false);
    expect(audioFx.getIsMuted()).toBe(false);
    expect(localStorage.getItem(AUDIO_MUTED_STORAGE_KEY)).toBe('false');
  });

  it('hydrates muted state from localStorage on initMuteFromStorage', () => {
    localStorage.setItem(AUDIO_MUTED_STORAGE_KEY, 'true');
    audioFx.initMuteFromStorage();
    expect(audioFx.getIsMuted()).toBe(true);

    localStorage.setItem(AUDIO_MUTED_STORAGE_KEY, 'false');
    audioFx.initMuteFromStorage();
    expect(audioFx.getIsMuted()).toBe(false);
  });

  it('notifies subscribers when audio mute state changes', () => {
    const listener = vi.fn();
    const unsubscribe = audioFx.subscribe(listener);

    // Should receive initial value immediately
    expect(listener).toHaveBeenCalledWith(false);

    audioFx.setMuted(true);
    expect(listener).toHaveBeenCalledWith(true);

    unsubscribe();
    audioFx.setMuted(false);
    expect(listener).toHaveBeenCalledTimes(2); // Initial (false) + true, no call after unsubscribe
  });

  it('avoids audio synthesis when isMuted is true', () => {
    const fakeOsc = {
      connect: vi.fn(),
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
      },
      start: vi.fn(),
      stop: vi.fn(),
    };
    const fakeGain = {
      connect: vi.fn(),
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
      },
    };
    const fakeFilter = {
      connect: vi.fn(),
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      Q: { value: 1 },
    };
    const fakeCtx = {
      state: 'running',
      currentTime: 10,
      sampleRate: 44100,
      destination: {},
      createDynamicsCompressor: vi.fn().mockReturnValue({
        connect: vi.fn(),
        threshold: {},
        knee: {},
        ratio: {},
        attack: {},
        release: {},
      }),
      createConvolver: vi.fn().mockReturnValue({ connect: vi.fn(), buffer: null }),
      createOscillator: vi.fn().mockReturnValue(fakeOsc),
      createGain: vi.fn().mockReturnValue(fakeGain),
      createBiquadFilter: vi.fn().mockReturnValue(fakeFilter),
      createBuffer: vi.fn().mockReturnValue({
        getChannelData: vi.fn().mockReturnValue(new Float32Array(100)),
      }),
      createBufferSource: vi.fn().mockReturnValue({
        buffer: null,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      }),
      resume: vi.fn().mockResolvedValue(undefined),
    };

    // Attach mock AudioContext to window
    vi.stubGlobal(
      'AudioContext',
      vi.fn().mockImplementation(() => fakeCtx)
    );

    const manager = new AudioManager();

    // Muted
    manager.setMuted(true);
    manager.playBowRelease('fire');
    manager.playArrowFlight('fire');
    manager.playTargetHit('hit', 'fire');
    manager.playShotgunReload();

    // Should not interact with audio context when muted
    expect(fakeCtx.createOscillator).not.toHaveBeenCalled();

    // Unmuted
    manager.setMuted(false);
    manager.playBowRelease('fire');
    expect(fakeCtx.createOscillator).toHaveBeenCalled();
    fakeCtx.createOscillator.mockClear();
    manager.playShotgunReload();
    expect(fakeCtx.createOscillator).toHaveBeenCalledTimes(3);
    expect(fakeOsc.start).toHaveBeenCalledWith(10.269);
    expect(fakeOsc.start).toHaveBeenCalledWith(10.474);
    expect(fakeOsc.start).toHaveBeenCalledWith(10.563);
  });

  it('plays the recorded correct voice, and stays silent when muted', async () => {
    const fakeBuffer = { duration: 0.626 };
    const voiceSource = { buffer: null, connect: vi.fn(), start: vi.fn(), disconnect: vi.fn() };
    const fakeGain = {
      connect: vi.fn(),
      disconnect: vi.fn(),
      gain: {
        value: 1,
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
        cancelScheduledValues: vi.fn(),
      },
    };
    const fakeCtx = {
      state: 'running',
      currentTime: 10,
      sampleRate: 44100,
      destination: {},
      decodeAudioData: vi.fn().mockResolvedValue(fakeBuffer),
      createDynamicsCompressor: vi.fn().mockReturnValue({
        connect: vi.fn(),
        threshold: {},
        knee: {},
        ratio: {},
        attack: {},
        release: {},
      }),
      createConvolver: vi.fn().mockReturnValue({ connect: vi.fn(), buffer: null }),
      createGain: vi.fn().mockReturnValue(fakeGain),
      createBiquadFilter: vi.fn().mockReturnValue({
        connect: vi.fn(),
        frequency: { value: 0 },
        Q: { value: 1 },
      }),
      createBuffer: vi.fn().mockReturnValue({
        getChannelData: vi.fn().mockReturnValue(new Float32Array(100)),
      }),
      createBufferSource: vi.fn().mockReturnValue(voiceSource),
      resume: vi.fn().mockResolvedValue(undefined),
    };
    vi.stubGlobal(
      'AudioContext',
      vi.fn().mockImplementation(() => fakeCtx)
    );
    const manager = new AudioManager();
    manager.setMuted(true);
    manager.playCorrectVoice();
    expect(fakeCtx.decodeAudioData).not.toHaveBeenCalled();

    manager.setMuted(false);
    manager.playCorrectVoice();
    await vi.waitFor(() => expect(voiceSource.start).toHaveBeenCalled());
    // Both answer voices preload on the first sound.
    expect(fakeCtx.decodeAudioData).toHaveBeenCalledTimes(2);
    expect(voiceSource.buffer).toBe(fakeBuffer);
  });

  it('renders audio mute toggle button in App header and allows toggling', async () => {
    await act(async () => {
      render(<App />);
    });

    const toggleBtn = screen.getByTestId('audio-mute-toggle');
    expect(toggleBtn).toBeInTheDocument();
    expect(toggleBtn).toHaveTextContent(/Sound On/i);

    // Click to mute
    await act(async () => {
      fireEvent.click(toggleBtn);
    });

    expect(toggleBtn).toHaveTextContent(/Muted/i);
    expect(localStorage.getItem(AUDIO_MUTED_STORAGE_KEY)).toBe('true');
    expect(audioFx.getIsMuted()).toBe(true);

    // Click to unmute
    await act(async () => {
      fireEvent.click(toggleBtn);
    });

    expect(toggleBtn).toHaveTextContent(/Sound On/i);
    expect(localStorage.getItem(AUDIO_MUTED_STORAGE_KEY)).toBe('false');
    expect(audioFx.getIsMuted()).toBe(false);
  });

  it('renders correctly with pre-existing muted state in localStorage', async () => {
    localStorage.setItem(AUDIO_MUTED_STORAGE_KEY, 'true');
    audioFx.initMuteFromStorage();

    await act(async () => {
      render(<App />);
    });

    const toggleBtn = screen.getByTestId('audio-mute-toggle');
    expect(toggleBtn).toHaveTextContent(/Muted/i);
  });
});
