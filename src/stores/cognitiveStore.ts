import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Deck, Flashcard, FeynmanConcept, JargonTerm, SM2Result, ConfidenceRating } from '@/types';

interface CognitiveStore {
  decks: Deck[];
  currentDeckId: string | null;
  concepts: FeynmanConcept[];
  currentConceptId: string | null;

  createDeck: (name: string, description: string) => string;
  deleteDeck: (id: string) => void;
  updateDeck: (id: string, updates: Partial<Deck>) => void;
  setCurrentDeck: (id: string | null) => void;

  addCard: (deckId: string, front: string, back: string) => void;
  updateCard: (deckId: string, cardId: string, updates: Partial<Flashcard>) => void;
  deleteCard: (deckId: string, cardId: string) => void;
  getDueCards: (deckId: string) => Flashcard[];
  reviewCard: (deckId: string, cardId: string, rating: ConfidenceRating) => void;

  createConcept: (title: string) => string;
  deleteConcept: (id: string) => void;
  updateConcept: (id: string, updates: Partial<FeynmanConcept>) => void;
  setCurrentConcept: (id: string | null) => void;
  analyzeJargon: (text: string) => JargonTerm[];
}

const JARGON_DICTIONARY: Record<string, string> = {
  'utilize': 'use', 'implement': 'do', 'facilitate': 'help', 'optimize': 'improve',
  'leverage': 'use', 'synergy': 'teamwork', 'paradigm': 'model', 'methodology': 'method',
  'framework': 'structure', 'ecosystem': 'environment', 'holistic': 'complete',
  'granular': 'detailed', 'scalable': 'growable', 'robust': 'strong', 'seamless': 'smooth',
  'actionable': 'doable', 'bandwidth': 'capacity', 'deep dive': 'detailed look',
  'low-hanging fruit': 'easy wins', 'move the needle': 'make a difference',
  'touch base': 'talk', 'circle back': 'follow up', 'ping': 'contact', 'align': 'agree',
  'socialize': 'share', 'evangelize': 'promote', 'disruptive': 'new', 'innovative': 'new',
  'revolutionary': 'new', 'game-changing': 'important', 'best-in-class': 'best',
  'cutting-edge': 'new', 'state-of-the-art': 'modern', 'next-generation': 'new',
  'future-proof': 'lasting', 'mission-critical': 'essential', 'value-add': 'useful',
  'core competency': 'strength', 'strategic': 'planned', 'tactical': 'practical',
  'operationalize': 'do', 'operational': 'working', 'functionality': 'features',
  'deliverable': 'result', 'stakeholder': 'person involved', 'buy-in': 'agreement',
  'sign-off': 'approval', 'go-live': 'launch', 'soft launch': 'test launch',
  'hard launch': 'full launch', 'beta': 'test version', 'alpha': 'early version',
  'MVP': 'basic version', 'POC': 'proof of concept', 'R&D': 'research', 'KPI': 'metric',
  'OKR': 'goal', 'SLA': 'promise', 'SOP': 'procedure', 'CRUD': 'create read update delete',
  'API': 'interface', 'SDK': 'toolkit', 'UI': 'interface', 'UX': 'experience',
  'CI/CD': 'automation', 'DevOps': 'development operations', 'Agile': 'flexible',
  'Scrum': 'framework', 'Kanban': 'board', 'sprint': 'cycle', 'backlog': 'list',
  'standup': 'meeting', 'retrospective': 'review', 'velocity': 'speed', 'burndown': 'progress',
  'story points': 'effort', 'epic': 'big task', 'user story': 'feature',
  'acceptance criteria': 'requirements', 'definition of done': 'complete',
  'technical debt': 'shortcuts', 'refactor': 'clean up', 'legacy': 'old',
  'deprecated': 'outdated', 'migration': 'move', 'on-premise': 'local',
  'cloud-native': 'cloud-built', 'microservices': 'small services', 'monolith': 'single app',
  'container': 'package', 'orchestration': 'management', 'kubernetes': 'k8s',
  'docker': 'container', 'serverless': 'managed', 'lambda': 'function',
  'event-driven': 'reactive', 'pub/sub': 'messaging', 'message queue': 'queue',
  'load balancing': 'distribution', 'auto-scaling': 'auto-resize', 'observability': 'monitoring',
  'telemetry': 'data', 'tracing': 'tracking', 'profiling': 'measuring', 'benchmarking': 'comparing',
  'latency': 'delay', 'throughput': 'rate', 'availability': 'uptime', 'reliability': 'dependability',
  'durability': 'persistence', 'consistency': 'uniformity', 'partition tolerance': 'network resilience',
  'CAP theorem': 'trade-off', 'ACID': 'transaction properties', 'BASE': 'eventual consistency',
  'eventual consistency': 'delayed sync', 'strong consistency': 'immediate sync',
  'idempotent': 'repeatable', 'deterministic': 'predictable', 'stateless': 'no memory',
  'stateful': 'has memory', 'immutable': 'unchangeable', 'mutable': 'changeable',
  'pure function': 'predictable function', 'side effect': 'external change',
  'referential transparency': 'substitutable', 'memoization': 'caching', 'currying': 'partial application',
  'composition': 'combining', 'higher-order function': 'function of functions',
  'functor': 'mappable', 'monad': 'chainable', 'applicative': 'applicable',
  'lazy evaluation': 'delayed computation', 'strict evaluation': 'immediate computation',
  'tail recursion': 'optimized recursion', 'closure': 'captured scope', 'hoisting': 'lifting',
  'scope': 'visibility', 'context': 'environment', 'this binding': 'context binding',
  'prototype': 'blueprint', 'inheritance': 'extension', 'polymorphism': 'many forms',
  'encapsulation': 'hiding', 'abstraction': 'simplification', 'interface': 'contract',
  'implementation': 'details', 'dependency injection': 'providing dependencies',
  'inversion of control': 'control reversal', 'factory': 'creator', 'singleton': 'single instance',
  'builder': 'step-by-step creator', 'adapter': 'wrapper',
  'decorator': 'enhancer', 'facade': 'simplified interface', 'proxy': 'placeholder',
  'observer': 'watcher', 'strategy': 'algorithm', 'template method': 'skeleton',
  'visitor': 'separated operation', 'command': 'action object', 'mediator': 'coordinator',
  'state': 'condition', 'chain of responsibility': 'pipeline', 'interpreter': 'language processor',
  'iterator': 'traverser', 'memento': 'snapshot',
};
function calculateSM2(
  easeFactor: number,
  interval: number,
  repetitions: number,
  rating: ConfidenceRating
): SM2Result {
  let newEaseFactor = easeFactor;
  let newInterval = interval;
  let newRepetitions = repetitions;

  switch (rating) {
    case 'again':
      newRepetitions = 0;
      newInterval = 1;
      newEaseFactor = Math.max(1.3, easeFactor - 0.2);
      break;
    case 'hard':
      newRepetitions += 1;
      if (newRepetitions === 1) newInterval = 1;
      else if (newRepetitions === 2) newInterval = 6;
      else newInterval = Math.round(interval * 1.2);
      newEaseFactor = Math.max(1.3, easeFactor - 0.15);
      break;
    case 'good':
      newRepetitions += 1;
      if (newRepetitions === 1) newInterval = 1;
      else if (newRepetitions === 2) newInterval = 6;
      else newInterval = Math.round(interval * easeFactor);
      break;
    case 'easy':
      newRepetitions += 1;
      if (newRepetitions === 1) newInterval = 1;
      else if (newRepetitions === 2) newInterval = 6;
      else newInterval = Math.round(interval * easeFactor * 1.3);
      newEaseFactor = easeFactor + 0.15;
      break;
  }

  const nextReview = Date.now() + newInterval * 24 * 60 * 60 * 1000;

  return {
    easeFactor: newEaseFactor,
    interval: newInterval,
    repetitions: newRepetitions,
    nextReview,
  };
}

const INITIAL_DECKS: Deck[] = [
  {
    id: 'demo-deck-1',
    name: 'JavaScript Fundamentals',
    description: 'Core JS concepts every developer should know',
    cards: [
      {
        id: 'card-1',
        front: 'What is a closure in JavaScript?',
        back: 'A closure is a function that has access to variables in its outer (enclosing) scope even after the outer function has returned.',
        deckId: 'demo-deck-1',
        easeFactor: 2.5,
        interval: 1,
        repetitions: 0,
        nextReview: Date.now(),
        lastReviewed: 0,
        createdAt: Date.now(),
      },
    ],
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
];

const INITIAL_CONCEPTS: FeynmanConcept[] = [
  {
    id: 'demo-concept-1',
    title: 'How a Hash Map Works',
    explanation: 'A hash map stores key-value pairs. When you add data, it runs the key through a hash function to get an index. That index points to a bucket in an array. If two keys hash to the same index, you get a collision. To handle this, each bucket can hold a linked list or another array. When you look up a key, it hashes again, finds the bucket, then searches through that bucket for the matching key.',
    jargonTerms: [
      { term: 'hash function', position: 85, length: 12, suggestion: 'scrambler' },
      { term: 'collision', position: 198, length: 9, suggestion: 'overlap' },
      { term: 'bucket', position: 165, length: 6, suggestion: 'slot' },
    ],
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now() - 172800000,
  },
];
export const useCognitiveStore = create<CognitiveStore>()(
  persist(
    (set, get) => ({
      decks: INITIAL_DECKS,
      currentDeckId: 'demo-deck-1',
      concepts: INITIAL_CONCEPTS,
      currentConceptId: 'demo-concept-1',

      createDeck: (name, description) => {
        const id = `deck-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const newDeck: Deck = {
          id,
          name,
          description,
          cards: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({ decks: [...state.decks, newDeck], currentDeckId: id }));
        return id;
      },

      deleteDeck: (id) =>
        set((state) => ({
          decks: state.decks.filter((d) => d.id !== id),
          currentDeckId: state.currentDeckId === id ? null : state.currentDeckId,
        })),

      updateDeck: (id, updates) =>
        set((state) => ({
          decks: state.decks.map((d) =>
            d.id === id ? { ...d, ...updates, updatedAt: Date.now() } : d
          ),
        })),

      setCurrentDeck: (id) => set({ currentDeckId: id }),

      addCard: (deckId, front, back) => {
        const newCard: Flashcard = {
          id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          front,
          back,
          deckId,
          easeFactor: 2.5,
          interval: 1,
          repetitions: 0,
          nextReview: Date.now(),
          lastReviewed: 0,
          createdAt: Date.now(),
        };
        set((state) => ({
          decks: state.decks.map((d) =>
            d.id === deckId ? { ...d, cards: [...d.cards, newCard], updatedAt: Date.now() } : d
          ),
        }));
      },

      updateCard: (deckId, cardId, updates) =>
        set((state) => ({
          decks: state.decks.map((d) =>
            d.id === deckId
              ? {
                  ...d,
                  cards: d.cards.map((c) =>
                    c.id === cardId ? { ...c, ...updates } : c
                  ),
                  updatedAt: Date.now(),
                }
              : d
          ),
        })),

      deleteCard: (deckId, cardId) =>
        set((state) => ({
          decks: state.decks.map((d) =>
            d.id === deckId
              ? { ...d, cards: d.cards.filter((c) => c.id !== cardId), updatedAt: Date.now() }
              : d
          ),
        })),

      getDueCards: (deckId) => {
        const deck = get().decks.find((d) => d.id === deckId);
        if (!deck) return [];
        const now = Date.now();
        return deck.cards.filter((c) => c.nextReview <= now).sort((a, b) => a.nextReview - b.nextReview);
      },

      reviewCard: (deckId, cardId, rating) => {
        const deck = get().decks.find((d) => d.id === deckId);
        const card = deck?.cards.find((c) => c.id === cardId);
        if (!card) return;

        const result = calculateSM2(card.easeFactor, card.interval, card.repetitions, rating);

        get().updateCard(deckId, cardId, {
          ...result,
          lastReviewed: Date.now(),
        });
      },

      createConcept: (title) => {
        const id = `concept-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const newConcept: FeynmanConcept = {
          id,
          title,
          explanation: '',
          jargonTerms: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({ concepts: [...state.concepts, newConcept], currentConceptId: id }));
        return id;
      },

      deleteConcept: (id) =>
        set((state) => ({
          concepts: state.concepts.filter((c) => c.id !== id),
          currentConceptId: state.currentConceptId === id ? null : state.currentConceptId,
        })),

      updateConcept: (id, updates) =>
        set((state) => ({
          concepts: state.concepts.map((c) =>
            c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c
          ),
        })),

      setCurrentConcept: (id) => set({ currentConceptId: id }),

      analyzeJargon: (text) => {
        const terms: JargonTerm[] = [];
        const lowerText = text.toLowerCase();

        for (const [jargon, suggestion] of Object.entries(JARGON_DICTIONARY)) {
          let index = lowerText.indexOf(jargon);
          while (index !== -1) {
            terms.push({
              term: jargon,
              position: index,
              length: jargon.length,
              suggestion,
            });
            index = lowerText.indexOf(jargon, index + 1);
          }
        }

        return terms.sort((a, b) => a.position - b.position);
      },
    }),
    {
      name: 'auralis-cognitive',
      storage: createJSONStorage(() => localStorage),
    }
  )
);