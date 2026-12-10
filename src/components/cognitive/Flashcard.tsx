'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronLeft, ChevronRight, Brain, Zap, Smile, Frown } from 'lucide-react';
import { Button, Card, Badge, Progress } from '@/components/ui';
import { useCognitiveStore } from '@/stores/cognitiveStore';
import { ConfidenceRating } from '@/types';

interface FlashcardProps {
  deckId?: string;
}

export function Flashcard({ deckId: propDeckId }: FlashcardProps) {
  const {
    decks,
    currentDeckId,
    getDueCards,
    reviewCard,
    addCard,
  } = useCognitiveStore();

  const deckId = propDeckId || currentDeckId;
  const deck = decks.find((d) => d.id === deckId);
  const dueCards = deckId ? getDueCards(deckId) : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  const card = dueCards[currentIndex];
  const totalDue = dueCards.length;
  const progress = totalDue > 0 ? (currentIndex + 1) / totalDue : 0;

  if (!card) {
    return null;
  }

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
    if (!isFlipped) setShowAnswer(true);
  }, [isFlipped]);

  const handleRating = useCallback(
    (rating: ConfidenceRating) => {
      if (!card || !deckId) return;
      reviewCard(deckId, card.id, rating);
      setIsFlipped(false);
      setShowAnswer(false);
      if (currentIndex < totalDue - 1) {
        setCurrentIndex((prev) => prev + 1);
      }
    },
    [card, deckId, currentIndex, totalDue, reviewCard]
  );

  const handleNext = useCallback(() => {
    if (currentIndex < totalDue - 1) {
      setCurrentIndex((prev) => prev + 1);
      setIsFlipped(false);
      setShowAnswer(false);
    }
  }, [currentIndex, totalDue]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setIsFlipped(false);
      setShowAnswer(false);
    }
  }, [currentIndex]);

  const handleAddCard = useCallback(() => {
    if (!deckId || !newFront.trim() || !newBack.trim()) return;
    addCard(deckId, newFront.trim(), newBack.trim());
    setNewFront('');
    setNewBack('');
    setShowAddCard(false);
  }, [deckId, newFront, newBack, addCard]);

  const ratings: { value: ConfidenceRating; label: string; icon: React.ReactNode; color: string }[] = [
    { value: 'again', label: 'Again', icon: <Frown className="w-5 h-5" />, color: 'velvet-rose' },
    { value: 'hard', label: 'Hard', icon: <Zap className="w-5 h-5" />, color: 'velvet-rose' },
    { value: 'good', label: 'Good', icon: <Smile className="w-5 h-5" />, color: 'lucid-cyan' },
    { value: 'easy', label: 'Easy', icon: <Brain className="w-5 h-5" />, color: 'aurora-violet' },
  ];

  if (!deck) {
    return (
      <Card className="text-center py-12">
        <Brain className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <h3 className="font-serif text-xl font-semibold text-text-primary mb-2">No Deck Selected</h3>
        <p className="text-text-muted">Select or create a deck to start reviewing</p>
      </Card>
    );
  }

  if (totalDue === 0) {
    return (
      <Card className="text-center py-12">
        <Brain className="w-12 h-12 text-lucid-cyan mx-auto mb-4" />
        <h3 className="font-serif text-xl font-semibold text-text-primary mb-2">All Caught Up!</h3>
        <p className="text-text-muted mb-4">No cards due for review in "{deck.name}"</p>
        <Button variant="ghost" onClick={() => setShowAddCard(true)}>
          <RotateCcw className="w-4 h-4 mr-2" />
          Add New Card
        </Button>
      </Card>
    );
  }
  return (
    <div className="w-full max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-xl font-semibold text-text-primary">{deck.name}</h3>
          <p className="text-text-muted text-sm">{deck.description}</p>
        </div>
        <Badge variant="outline" dot>{totalDue} due</Badge>
      </div>

      <Progress value={progress * 100} size="sm" showLabel className="mb-6" />

      <AnimatePresence mode="wait">
        <motion.div
          key={card.id}
          initial={{ opacity: 0, y: 20, rotateY: 90 }}
          animate={{ opacity: 1, y: 0, rotateY: 0 }}
          exit={{ opacity: 0, y: -20, rotateY: -90 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
          className="perspective-1000"
        >
          <div
            className="relative w-full h-[300px] md:h-[350px] cursor-pointer"
            onClick={handleFlip}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleFlip()}
            aria-label={isFlipped ? 'Show question' : 'Show answer'}
          >
            <motion.div
              className="absolute w-full h-full transform-style-3d transition-all duration-700"
              style={{
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="absolute w-full h-full backface-hidden glass-strong flex items-center justify-center p-8">
                <div className="text-center max-w-xl">
                  <div className="font-serif text-2xl md:text-3xl lg:text-4xl text-text-primary leading-relaxed whitespace-pre-wrap">
                    {card.front}
                  </div>
                  {!isFlipped && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-8 flex items-center justify-center gap-2 text-text-muted"
                    >
                      <RotateCcw className="w-5 h-5 animate-pulse" />
                      <span>Click to reveal</span>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="absolute w-full h-full backface-hidden glass-strong flex items-center justify-center p-8 rotate-y-180">
                <div className="text-center max-w-xl">
                  <div className="font-serif text-2xl md:text-3xl lg:text-4xl text-text-primary leading-relaxed whitespace-pre-wrap">
                    {card.back}
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-1">
                    <Badge variant="outline" size="sm" dot className="text-lucid-cyan border-lucid-cyan/30">
                      Ease: {card.easeFactor.toFixed(1)}
                    </Badge>
                    <Badge variant="outline" size="sm" dot className="text-aurora-violet border-aurora-violet/30">
                      Interval: {card.interval}d
                    </Badge>
                    <Badge variant="outline" size="sm" dot className="text-velvet-rose border-velvet-rose/30">
                      Reps: {card.repetitions}
                    </Badge>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
      {showAnswer && (
        <div className="mt-6 grid grid-cols-4 gap-2">
          {ratings.map((rating) => (
            <Button
              key={rating.value}
              variant="secondary"
              className="h-20 flex flex-col gap-2 text-left"
              onClick={() => handleRating(rating.value)}
            >
              {rating.icon}
              <span className="font-medium">{rating.label}</span>
              <span className="text-xs text-text-muted">
                {rating.value === 'again' ? '<1m' :
                 rating.value === 'hard' ? '~1d' :
                 rating.value === 'good' ? `${card?.interval || 1}d` :
                 `${Math.round((card?.interval || 1) * 1.3)}d`}
              </span>
            </Button>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={handlePrev} disabled={currentIndex === 0}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-text-muted text-sm">{currentIndex + 1} / {totalDue}</span>
        <Button variant="ghost" size="sm" onClick={handleNext} disabled={currentIndex === totalDue - 1}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <AnimatePresence>
        {showAddCard && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mt-8 glass p-6 rounded-xl space-y-4"
          >
            <h4 className="font-semibold text-text-primary">Add New Card</h4>
            <div>
              <label className="block text-text-muted text-sm mb-1">Front (Question)</label>
              <textarea value={newFront} onChange={(e) => setNewFront(e.target.value)} className="input-field min-h-[80px]" placeholder="What is a closure?" />
            </div>
            <div>
              <label className="block text-text-muted text-sm mb-1">Back (Answer)</label>
              <textarea value={newBack} onChange={(e) => setNewBack(e.target.value)} className="input-field min-h-[80px]" placeholder="A closure is a function that..." />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowAddCard(false)}>Cancel</Button>
              <Button onClick={handleAddCard}>Add Card</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showAddCard && totalDue > 0 && (
        <Button variant="ghost" onClick={() => setShowAddCard(true)} className="mt-4 w-full">
          <RotateCcw className="w-4 h-4 mr-2" /> Add Another Card
        </Button>
      )}
    </div>
  );
}