import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Volume2, VolumeX, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/ivData';
import { soundEngine } from '../utils/soundEngine';

interface PharmacologyQuizProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const BEST_SCORE_STORAGE_KEY = 'iv_lab_best_quiz_score';

export const PharmacologyQuiz: React.FC<PharmacologyQuizProps> = ({
  soundEnabled,
  onToggleSound,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const current = QUIZ_QUESTIONS[questionIndex];
  const answered = selectedOption !== null;

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
      } catch {
        // Ignore storage errors
      }
    }
  }, [score, bestScore]);

  function handleSelectOption(optionIdx: number) {
    if (answered) return;
    soundEngine.unlock();
    const isCorrect = optionIdx === current.correctIndex;
    soundEngine.playQuizFeedback(isCorrect);
    setSelectedOption(optionIdx);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  }

  function handleNext() {
    if (questionIndex + 1 >= QUIZ_QUESTIONS.length) {
      setCompleted(true);
    } else {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  }

  function handleRestart() {
    setQuestionIndex(0);
    setScore(0);
    setSelectedOption(null);
    setCompleted(false);
  }

  return (
    <section
      id="quiz"
      aria-labelledby="quiz-heading"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 max-w-3xl mx-auto"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2
            id="quiz-heading"
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            Clinical Pharmacology Check
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Test physical, chemical, and Y-site compatibility principles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
          <span>
            Question {completed ? QUIZ_QUESTIONS.length : questionIndex + 1} / {QUIZ_QUESTIONS.length}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Score: {score} / {QUIZ_QUESTIONS.length}
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>Best: {bestScore}</span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-sans text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>Sound on</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-6">
        <div
          className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-300"
          style={{
            width: `${
              ((completed ? QUIZ_QUESTIONS.length : questionIndex + (answered ? 1 : 0)) /
                QUIZ_QUESTIONS.length) *
              100
            }%`,
          }}
        />
      </div>

      {completed ? (
        <div className="py-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Quiz complete
          </p>
          <h3 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Final score: <span className="font-mono tabular-nums">{score}</span> out of{' '}
            <span className="font-mono tabular-nums">{QUIZ_QUESTIONS.length}</span>
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
            {score === QUIZ_QUESTIONS.length
              ? 'Perfect run. Every compatibility mechanism and diluent rule answered accurately.'
              : score >= 6
                ? 'Strong grasp of core IV compatibility principles. Review any missed mechanisms in the simulator.'
                : 'Use the simulator presets and pair matrix to inspect the underlying acid-base, salt, and degradation reactions.'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restart quiz</span>
          </button>
        </div>
      ) : (
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4 leading-snug">
            {current.question}
          </h3>

          <div className="space-y-2.5" role="radiogroup" aria-label={current.question}>
            {current.options.map((optionText, idx) => {
              const isCorrectOption = idx === current.correctIndex;
              const isSelected = idx === selectedOption;

              let optionStyle =
                'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100';

              if (answered) {
                if (isCorrectOption) {
                  optionStyle =
                    'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                } else if (isSelected) {
                  optionStyle =
                    'border-rose-600 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                } else {
                  optionStyle =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={optionText}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full flex items-center justify-between gap-3 text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${optionStyle}`}
                >
                  <span>{optionText}</span>
                  {answered && isCorrectOption && (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {answered && isSelected && !isCorrectOption && (
                    <XCircle
                      className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm text-slate-700 dark:text-slate-200">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {selectedOption === current.correctIndex ? 'Correct. ' : 'Not quite. '}
              </strong>
              {current.explanation}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!answered}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{questionIndex + 1 >= QUIZ_QUESTIONS.length ? 'Finish' : 'Next question'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
