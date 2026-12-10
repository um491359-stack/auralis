import { useEffect, useCallback } from 'react';
import { useAudioStore } from '@/stores/audioStore';
import { useSettingsStore } from '@/stores/settingsStore';
import audioEngine from '@/lib/audioEngine';

export function useAudio() {
  const {
    source,
    volume,
    isPlaying,
    spotifyConnected,
    spotifyDeviceId,
    currentTrack,
    ambientType,
    ambientVolume,
    setSource,
    setVolume,
    setIsPlaying,
    setSpotifyConnected,
    setSpotifyDeviceId,
    setCurrentTrack,
    setAmbientType,
    setAmbientVolume,
  } = useAudioStore();

  const { soundEnabled } = useSettingsStore();

  useEffect(() => {
    if (!audioEngine.isInitialized) {
      audioEngine.init();
    }

    audioEngine.setMasterVolume(volume);
    audioEngine.setAmbientVolume(ambientVolume);

    return () => {
      audioEngine.suspend();
    };
  }, [volume, ambientVolume]);

  const play = useCallback(async () => {
    if (!soundEnabled) return;

    await audioEngine.init();

    if (source === 'ambient') {
      audioEngine.playAmbient(ambientType, ambientVolume);
    }

    setIsPlaying(true);
  }, [soundEnabled, source, ambientType, ambientVolume, setIsPlaying]);

  const pause = useCallback(() => {
    if (source === 'ambient') {
      audioEngine.stopAmbient();
    }
    setIsPlaying(false);
  }, [source, setIsPlaying]);

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, play, pause]);

  const changeSource = useCallback((newSource: typeof source) => {
    if (source === 'ambient') {
      audioEngine.stopAmbient();
    }
    setSource(newSource);
    if (newSource === 'ambient' && isPlaying) {
      audioEngine.playAmbient(ambientType, ambientVolume);
    }
  }, [source, isPlaying, ambientType, ambientVolume, setSource]);

  const changeAmbientType = useCallback((type: typeof ambientType) => {
    setAmbientType(type);
    if (source === 'ambient' && isPlaying) {
      audioEngine.playAmbient(type, ambientVolume);
    }
  }, [source, isPlaying, ambientVolume, setAmbientType]);

  const setVol = useCallback((vol: number) => {
    setVolume(vol);
    audioEngine.setMasterVolume(vol);
  }, [setVolume]);

  const setAmbVol = useCallback((vol: number) => {
    setAmbientVolume(vol);
    audioEngine.setAmbientVolume(vol);
  }, [setAmbientVolume]);

  return {
    source,
    volume,
    isPlaying,
    spotifyConnected,
    spotifyDeviceId,
    currentTrack,
    ambientType,
    ambientVolume,
    play,
    pause,
    toggle,
    changeSource,
    changeAmbientType,
    setVolume: setVol,
    setAmbientVolume: setAmbVol,
    setSpotifyConnected,
    setSpotifyDeviceId,
    setCurrentTrack,
  };
}