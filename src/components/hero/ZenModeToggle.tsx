'use client';

import { motion } from 'framer-motion';
import { Minimize2, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { useSettingsStore } from '@/stores/settingsStore';
import { cn } from '@/lib/utils';

export function ZenModeToggle() {
  const { zenMode, setZenMode } = useSettingsStore();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setZenMode(!zenMode)}
      className={cn(
        'gap-2 px-4 py-2',
        zenMode && 'text-lucid-cyan border-lucid-cyan/30 bg-lucid-cyan/10'
      )}
      aria-label={zenMode ? 'Exit Zen Mode' : 'Enter Zen Mode'}
    >
      <motion.span
        initial={false}
        animate={{ rotate: zenMode ? 180 : 0, scale: [1, 0.8, 1] }}
        transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {zenMode ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
      </motion.span>
      <span className="font-medium text-sm hidden sm:inline">
        {zenMode ? 'Exit Zen' : 'Zen Mode'}
      </span>
    </Button>
  );
}