'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { VolumeX, Music, Waves, Radio } from 'lucide-react';
import { Button, Slider, Card } from '@/components/ui';
import { useAudio } from '@/hooks/useAudio';
import { cn } from '@/lib/utils';



export function AudioPlayer() {
  const {
    source,
    volume,
    isPlaying,
    ambientType,
    ambientVolume,
    spotifyConnected,
    currentTrack,
    toggle,
    changeSource,
    changeAmbientType,
    setVolume,
    setAmbientVolume,
  } = useAudio();



  return (
    <Card variant="hover" padding="lg" className="w-full max-w-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-aurora-violet/20 to-lucid-cyan/20 flex items-center justify-center">
            <Music className="w-6 h-6 text-aurora-violet" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold text-text-primary">Audio Engine</h3>
            <p className="text-text-muted text-sm">Focus soundscape</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className={cn('gap-1.5', isPlaying && 'text-lucid-cyan')}
        >
          {isPlaying ? (
            <>
              <span className="w-2 h-2 rounded-full bg-lucid-cyan animate-pulse" />
              Playing
            </>
          ) : (
            'Paused'
          )}
        </Button>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-text-muted text-sm mb-3">Source</label>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {[
              { id: 'ambient', label: 'Ambient', icon: Waves },
              { id: 'spotify', label: 'Spotify', icon: Radio, disabled: !spotifyConnected },
              { id: 'silence', label: 'Silence', icon: VolumeX },
            ].map((opt) => (
              <Button
                key={opt.id}
                variant={source === opt.id ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => changeSource(opt.id as any)}
                disabled={opt.disabled}
                className="whitespace-nowrap gap-2"
              >
                <opt.icon className="w-4 h-4" />
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-text-muted text-sm">Master Volume</label>
            <span className="font-mono text-text-primary">{Math.round(volume * 100)}%</span>
          </div>
          <Slider
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            min={0}
            max={1}
            step={0.05}
          />
        </div>
        {source === 'ambient' && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-text-muted text-sm mb-3">Ambient Type</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'pinkNoise', label: 'Pink Noise', emoji: '📡' },
                    { id: 'rain', label: 'Rainfall', emoji: '🌧️' },
                    { id: 'campfire', label: 'Campfire', emoji: '🔥' },
                    { id: 'ocean', label: 'Ocean Waves', emoji: '🌊' },
                    { id: 'whitenoise', label: 'White Noise', emoji: '📻' },
                  ].map((type) => (
                    <Button
                      key={type.id}
                      variant={ambientType === type.id ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => changeAmbientType(type.id as any)}
                      className="gap-1.5"
                    >
                      <span>{type.emoji}</span>
                      <span className="hidden sm:inline">{type.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-text-muted text-sm">Ambient Volume</label>
                  <span className="font-mono text-text-primary">{Math.round(ambientVolume * 100)}%</span>
                </div>
                <Slider
                  value={ambientVolume}
                  onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                  min={0}
                  max={1}
                  step={0.05}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {source === 'spotify' && spotifyConnected && currentTrack && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-4 rounded-xl"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-aurora-violet/20 to-lucid-cyan/20 flex items-center justify-center overflow-hidden">
                {currentTrack.albumArt ? (
                  <img src={currentTrack.albumArt} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Music className="w-8 h-8 text-aurora-violet" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary truncate">{currentTrack.name}</p>
                <p className="text-text-muted text-sm truncate">{currentTrack.artist}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Slider
                    value={currentTrack.progress / currentTrack.duration}
                    onChange={() => {}}
                    max={1}
                    min={0}
                    step={0.01}
                    className="w-full max-w-xs"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {source === 'spotify' && !spotifyConnected && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-6 rounded-xl text-center"
          >
            <Radio className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="text-text-muted mb-4">Connect Spotify to stream playlists</p>
            <Button onClick={() => {}} variant="primary">
              <Radio className="w-4 h-4 mr-2" />
              Connect Spotify
            </Button>
          </motion.div>
        )}

        {!spotifyConnected && source !== 'spotify' && (
          <div className="pt-4 border-t border-white/10">
            <p className="text-text-muted text-sm text-center">
              <Radio className="w-4 h-4 inline mr-1" />
              Spotify: {spotifyConnected ? 'Connected' : 'Not connected'}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}