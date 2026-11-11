import React, { useState, useEffect } from 'react';
import { X, Target, CheckCircle2, HelpCircle, ArrowRight, Award, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { TURTLE_CHALLENGES } from '../constants/challenges';
import type { Challenge } from '../types/challenges';
import { sounds } from '../services/soundEffects';

interface ChallengesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCode: string;
  onLoadChallenge: (challenge: Challenge) => void;
}

export const ChallengesModal: React.FC<ChallengesModalProps> = ({
  isOpen,
  onClose,
  currentCode,
  onLoadChallenge
}) => {
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge>(TURTLE_CHALLENGES[0]);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('turtle_completed_missions') || '[]');
    } catch {
      return [];
    }
  });
  const [verificationFeedback, setVerificationFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setShowHint(false);
    setVerificationFeedback(null);
  }, [selectedChallenge]);

  if (!isOpen) return null;

  const handleVerify = () => {
    const codeLower = currentCode.toLowerCase();
    const missingKeywords = selectedChallenge.solutionKeywords.filter(
      kw => !codeLower.includes(kw.toLowerCase())
    );

    if (missingKeywords.length === 0) {
      setVerificationFeedback({
        success: true,
        message: '🎉 Awesome! Your code meets all the mission goals. You earned 3 stars!'
      });
      sounds.playFanfare();
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 }
      });

      if (!completedIds.includes(selectedChallenge.id)) {
        const next = [...completedIds, selectedChallenge.id];
        setCompletedIds(next);
        try {
          localStorage.setItem('turtle_completed_missions', JSON.stringify(next));
        } catch {}
      }
    } else {
      setVerificationFeedback({
        success: false,
        message: `Almost there! Your code still needs: ${missingKeywords.map(k => `"${k}"`).join(', ')}. Keep experimenting!`
      });
      sounds.playError();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white m-0">Turtle Missions & Coding Quests</h2>
              <p className="text-xs text-slate-400">Step-by-step challenges for young programmers</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
              <Award className="w-3.5 h-3.5" />
              <span>{completedIds.length} / {TURTLE_CHALLENGES.length} Completed</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Missions Body: Split Selection list + Detail card */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left: Challenge Selector list */}
          <div className="w-full md:w-1/3 border-r border-slate-800 overflow-y-auto p-3 space-y-2 bg-slate-950/40">
            {TURTLE_CHALLENGES.map((ch, idx) => {
              const isCompleted = completedIds.includes(ch.id);
              const isSelected = selectedChallenge.id === ch.id;

              return (
                <div
                  key={ch.id}
                  onClick={() => setSelectedChallenge(ch)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer select-none ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-500/40 shadow-sm'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {ch.difficulty}
                    </span>
                    {isCompleted && (
                      <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Solved</span>
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-bold text-slate-200 mb-1">
                    {idx + 1}. {ch.title.split(': ')[1] || ch.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {ch.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right: Challenge Details & Verification */}
          <div className="w-full md:w-2/3 p-5 overflow-y-auto flex flex-col justify-between bg-slate-900/60">
            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  {selectedChallenge.difficulty}
                </span>
                <h2 className="text-lg font-bold text-white mt-2 mb-1">
                  {selectedChallenge.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedChallenge.description}
                </p>
              </div>

              {/* Goal Card */}
              <div className="bg-slate-950/80 rounded-xl p-3.5 border border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-1">
                  <Target className="w-4 h-4" />
                  <span>Mission Goal:</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedChallenge.goal}
                </p>
              </div>

              {/* Hint Card */}
              <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800/80">
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hide Teacher Hint' : 'Need a Teacher Hint? Click here!'}</span>
                </button>
                {showHint && (
                  <p className="mt-2 text-xs text-slate-400 font-mono bg-slate-900 p-2.5 rounded border border-slate-800">
                    💡 {selectedChallenge.hint}
                  </p>
                )}
              </div>

              {/* Feedback Alert if tested */}
              {verificationFeedback && (
                <div className={`p-3 rounded-xl border text-xs leading-relaxed ${
                  verificationFeedback.success
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                }`}>
                  {verificationFeedback.message}
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-6 border-t border-slate-800 flex items-center justify-between gap-3 mt-4">
              <button
                onClick={() => {
                  onLoadChallenge(selectedChallenge);
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors border border-slate-700"
              >
                <span>Load Starter Code</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleVerify}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-xs font-bold shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Verify My Code</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

