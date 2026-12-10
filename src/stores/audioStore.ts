import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AudioState, AudioSource, AmbientType, SpotifyTrack } from '@/types';

interface AudioStore extends AudioState {
  setSource: (source: AudioSource) => void;
  setVolume: (volume: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setSpotifyConnected: (connected: boolean) => void;
  setSpotifyDeviceId: (deviceId: string | null) => void;
  setCurrentTrack: (track: SpotifyTrack | null) => void;
  setAmbientType: (type: AmbientType) => void;
  setAmbientVolume: (volume: number) => void;
  togglePlayback: () => void;
}

const INITIAL_STATE: AudioState = {
  source: 'ambient',
  volume: 0.5,
  isPlaying: false,
  spotifyConnected: false,
  spotifyDeviceId: null,
  currentTrack: null,
  ambientType: 'rain',
  ambientVolume: 0.3,
};

export const useAudioStore = create<AudioStore>()(
  persist(
    (set) => ({
      ...INITIAL_STATE,

      setSource: (source) => set({ source }),
      setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
      setIsPlaying: (isPlaying) => set({ isPlaying }),
      setSpotifyConnected: (spotifyConnected) => set({ spotifyConnected }),
      setSpotifyDeviceId: (spotifyDeviceId) => set({ spotifyDeviceId }),
      setCurrentTrack: (currentTrack) => set({ currentTrack }),
      setAmbientType: (ambientType) => set({ ambientType }),
      setAmbientVolume: (ambientVolume) => set({ ambientVolume: Math.max(0, Math.min(1, ambientVolume)) }),

      togglePlayback: () => set((state) => ({ isPlaying: !state.isPlaying })),
    }),
    {
      name: 'auralis-audio',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        source: state.source,
        volume: state.volume,
        ambientType: state.ambientType,
        ambientVolume: state.ambientVolume,
      }),
    }
  )
);