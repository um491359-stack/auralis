'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Zap, Sparkles, Loader2, Trash2, Plus } from 'lucide-react';
import { Button, Card, Badge, Textarea, Input } from '@/components/ui';
import { useCognitiveStore } from '@/stores/cognitiveStore';
import { JargonTerm } from '@/types';

export function FeynmanLab() {
  const {
    concepts,
    currentConceptId,
    createConcept,
    deleteConcept,
    updateConcept,
    setCurrentConcept,
    analyzeJargon,
  } = useCognitiveStore();

  const concept = concepts.find((c) => c.id === currentConceptId);
  const [explanation, setExplanation] = useState(concept?.explanation || '');
  const [title, setTitle] = useState(concept?.title || '');
  const [jargonTerms, setJargonTerms] = useState<JargonTerm[]>(concept?.jargonTerms || []);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showNewConcept, setShowNewConcept] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  useEffect(() => {
    if (concept) {
      setExplanation(concept.explanation);
      setTitle(concept.title);
      setJargonTerms(concept.jargonTerms);
    }
  }, [concept]);

  const handleAnalyze = useCallback(async () => {
    if (!explanation.trim()) return;
    setIsAnalyzing(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const terms = analyzeJargon(explanation);
    setJargonTerms(terms);
    if (concept) {
      updateConcept(concept.id, { jargonTerms: terms });
    }
    setIsAnalyzing(false);
  }, [explanation, concept, analyzeJargon, updateConcept]);

  const handleSave = useCallback(() => {
    if (!concept) return;
    updateConcept(concept.id, {
      title,
      explanation,
      jargonTerms,
    });
  }, [concept, title, explanation, jargonTerms, updateConcept]);

  const handleCreateConcept = useCallback(() => {
    if (!newTitle.trim()) return;
    const id = createConcept(newTitle.trim());
    setCurrentConcept(id);
    setNewTitle('');
    setShowNewConcept(false);
  }, [newTitle, createConcept, setCurrentConcept]);

  const handleDeleteConcept = useCallback(() => {
    if (!concept) return;
    deleteConcept(concept.id);
  }, [concept, deleteConcept]);

  return (
    <div className="w-full max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-serif text-xl font-semibold text-text-primary">Feynman Concept Lab</h3>
          <p className="text-text-muted text-sm">Explain it simply. Find the jargon.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowNewConcept(true)}>
            <Plus className="w-4 h-4 mr-1" /> New Concept
          </Button>
          {concept && (
            <Button variant="ghost" size="sm" onClick={handleSave}>
              <Sparkles className="w-4 h-4 mr-1" /> Save
            </Button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showNewConcept && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass p-4 rounded-xl mb-6"
          >
            <div className="flex items-center gap-3">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Concept title (e.g., How a Hash Map Works)"
                className="flex-1"
                autoFocus
              />
              <Button onClick={handleCreateConcept}>Create</Button>
              <Button variant="ghost" onClick={() => setShowNewConcept(false)}>Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {concept ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card padding="lg">
            <div className="flex items-center justify-between mb-4">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="font-serif text-xl bg-transparent border-0 focus:ring-0 px-0 w-auto"
              />
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleDeleteConcept}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <Textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Write your explanation in plain English... Avoid jargon. Pretend you're teaching a 12-year-old."
              className="font-sans text-base leading-relaxed min-h-[300px]"
            />

            <div className="mt-4 flex items-center gap-3">
              <Button
                onClick={handleAnalyze}
                disabled={isAnalyzing || !explanation.trim()}
                className="gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Hunt Jargon
                  </>
                )}
              </Button>
              <Badge variant="outline" dot className={jargonTerms.length > 0 ? 'text-velvet-rose border-velvet-rose/30' : 'text-lucid-cyan border-lucid-cyan/30'}>
                {jargonTerms.length} terms found
              </Badge>
            </div>
          </Card>

          <Card padding="lg">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-text-primary">Jargon Hunter</h4>
              {jargonTerms.length > 0 && (
                <Badge variant="outline" size="sm">
                  <Brain className="w-3 h-3 mr-1" /> {jargonTerms.length} flagged
                </Badge>
              )}
            </div>

            {jargonTerms.length === 0 && !isAnalyzing ? (
              <div className="text-center py-12 text-text-muted">
                <Brain className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>Click "Hunt Jargon" to analyze your explanation for complex terms</p>
              </div>
            ) : isAnalyzing ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-aurora-violet mx-auto mb-4" />
                <p className="text-text-muted">Scanning for complex terminology...</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {jargonTerms.map((term, index) => (
                  <motion.div
                    key={`${term.term}-${index}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass p-4 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-velvet-rose font-medium">{term.term}</span>
                          <Badge variant="danger" size="sm">Complex</Badge>
                        </div>
                        <p className="text-text-muted text-sm">
                          Try: <span className="font-medium text-lucid-cyan">"{term.suggestion}"</span>
                        </p>
                        <p className="text-text-dim text-xs mt-1">
                          Found at position {term.position} (length {term.length})
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const before = explanation.slice(0, term.position);
                          const after = explanation.slice(term.position + term.length);
                          setExplanation(before + term.suggestion + after);
                        }}
                      >
                        <Zap className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : (
        <Card className="text-center py-16">
          <Brain className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="font-serif text-2xl font-semibold text-text-primary mb-2">No Concept Selected</h3>
          <p className="text-text-muted mb-6 max-w-md mx-auto">
            Create a new concept or select one from the sidebar to start explaining it in simple terms.
          </p>
          <Button onClick={() => setShowNewConcept(true)} size="lg">
            <Plus className="w-4 h-4 mr-2" /> Create Your First Concept
          </Button>
        </Card>
      )}
    </div>
  );
}