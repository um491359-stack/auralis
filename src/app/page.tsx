'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Volume2, Bell, HelpCircle, Github, Twitter } from 'lucide-react';
import { Button } from '@/components/ui';
import { Hero } from '@/components/hero';
import { Sidebar } from '@/components/Sidebar';
import { AudioVisualizer } from '@/components/audio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useAudio } from '@/hooks/useAudio';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  useReducedMotion();
  const { source, isPlaying, volume } = useAudio();
  const { zenMode: storeZenMode, setZenMode: setStoreZenMode } = useSettingsStore();

  useEffect(() => {
    setZenMode(storeZenMode);
  }, [storeZenMode]);

  useKeyboardShortcuts();

  const handleZenToggle = () => {
    const newZenMode = !zenMode;
    setZenMode(newZenMode);
    setStoreZenMode(newZenMode);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div
        className={cn(
          'fixed inset-0 z-0 pointer-events-none',
          'overflow-hidden'
        )}
        aria-hidden="true"
      >
        <div className="orb orb-1 animate-float" />
        <div className="orb orb-2 animate-float-delayed" />
        <div className="orb orb-3 animate-float-slow" />
        <div className="absolute inset-0 noise-overlay" />
      </div>

      <header className={cn(
        'fixed top-0 left-0 right-0 z-30 px-4 py-4',
        'flex items-center justify-between',
        'bg-void/80 backdrop-blur-[24px] border-b border-white/10',
        zenMode && 'opacity-0 pointer-events-none'
      )}>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </Button>
          <motion.h1
            className="font-serif text-xl font-semibold text-text-primary hidden sm:block"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            Auralis
          </motion.h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <Volume2 className="w-4 h-4 text-text-muted" />
            <span className="font-mono text-sm text-text-primary">{Math.round(volume * 100)}%</span>
          </div>

          <Button variant="ghost" size="sm" onClick={handleZenToggle} className={cn('gap-1.5', zenMode && 'text-lucid-cyan')}>
            {zenMode ? <Bell className="w-4 h-4" /> : <HelpCircle className="w-4 h-4" />}
            <span className="hidden sm:inline">{zenMode ? 'Exit Zen' : 'Zen Mode'}</span>
          </Button>

          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className={cn(
        'pt-20 pb-20 px-4',
        'flex flex-col items-center',
        zenMode && 'pt-10'
      )}>
        <Hero />
        
        {!zenMode && (
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="w-full max-w-5xl mt-12"
            >
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <section aria-labelledby="audio-heading">
                    <h2 id="audio-heading" className="sr-only">Audio Engine</h2>
                    <AudioVisualizer isPlaying={isPlaying} source={source} />
                  </section>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <footer className={cn(
        'fixed bottom-0 left-0 right-0 z-20 px-4 py-3',
        'bg-void/80 backdrop-blur-[24px] border-t border-white/10',
        zenMode && 'opacity-0 pointer-events-none'
      )}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <p className="text-text-muted text-xs">
            Auralis — Sensory Study Sanctuary
          </p>
          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-text-primary transition-colors" aria-label="GitHub">
              <Github className="w-5 h-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-text-primary transition-colors" aria-label="Twitter">
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}