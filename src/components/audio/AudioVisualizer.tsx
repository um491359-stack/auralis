'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AudioVisualizerProps {
  isPlaying: boolean;
  source: 'spotify' | 'ambient' | 'silence';
  className?: string;
}

export function AudioVisualizer({ isPlaying, source, className }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const animationRef = useRef<number>();
  const [bars, setBars] = useState<number[]>(Array(5).fill(0.1));

  useEffect(() => {
    if (source !== 'ambient' && source !== 'spotify') return;

    const initAudio = async () => {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 64;
        analyserRef.current.smoothingTimeConstant = 0.8;

        dataArrayRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);

        if (source === 'ambient') {
          return;
        }
      } catch (error) {
        console.warn('Audio visualizer init failed:', error);
      }
    };

    initAudio();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      audioContextRef.current?.close();
    };
  }, [source]);

  useEffect(() => {
    if (!isPlaying) {
      setBars(Array(5).fill(0.1));
      return;
    }

    const animate = () => {
      if (source === 'ambient') {
        setBars((prev) =>
          prev.map((bar) => {
            const target = 0.1 + Math.random() * 0.8;
            return bar + (target - bar) * 0.15;
          })
        );
      } else if (analyserRef.current && dataArrayRef.current) {
        const dataArray = dataArrayRef.current as Uint8Array<ArrayBuffer>;
        if (!dataArray) {
          setBars(Array(5).fill(0.1));
          return;
        }
        analyserRef.current.getByteFrequencyData(dataArray);
        const newBars: number[] = [];
        const step = Math.floor(dataArray.length / 5);
        for (let i = 0; i < 5; i++) {
          const value = dataArray[i * step]! / 255;
          newBars.push(Math.max(0.1, value));
        }
        setBars(newBars);
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [isPlaying, source]);

  return (
    <div
      ref={canvasRef}
      className={cn('flex items-end justify-center gap-1.5 h-16 md:h-20', className)}
      role="img"
      aria-label="Audio visualizer"
    >
      {bars.map((height, index) => (
        <motion.div
          key={index}
          className="w-2 md:w-3 rounded-full bg-gradient-to-t from-aurora-violet via-lucid-cyan to-velvet-rose"
          style={{
            height: `${Math.max(4, height * 100)}%`,
            minHeight: '4px',
            animationDelay: `${index * 100}ms`,
          }}
          animate={{ scaleY: [1, height, 1] }}
          transition={{
            duration: 0.3,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: index * 0.05,
          }}
        />
      ))}
    </div>
  );
}