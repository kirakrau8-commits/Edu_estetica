import React, { useState } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Award,
  X,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../../data/workshopData';
import { evaluateQuiz } from '../../utils/workshopLogic';

interface QuizTrainingToolProps {
  onClose: () => void;
  workshopMode: boolean;
}

export const QuizTrainingTool: React.FC<QuizTrainingToolProps> = ({
  onClose,
  workshopMode,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = answers[currentQuestion.id];
  const isAnswered = typeof selectedOption === 'number';
  const result = evaluateQuiz(QUIZ_QUESTIONS, answers);

  const handleSelectOption = (optionIndex: number) => {
    if (isAnswered) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b border-[#27272a]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-100 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-400 shrink-0" />
            Modo Quiz — Treinamento Rápido de Estética Automotiva
          </h2>
          <p className="text-sm text-zinc-400 mt-0.5">
            Teste seus conhecimentos práticos sobre produtos Vonixx, diluições, ordem de lavagem e regras de segurança.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#09090b] border border-[#27272a] text-zinc-300 hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar Modo Quiz"
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showSummary ? (
        <div className="space-y-5">
          {/* Final Score Banner */}
          <div className="p-6 rounded-xl bg-[#09090b] border border-blue-500/40 text-center">
            <Award className="w-10 h-10 text-amber-400 mx-auto mb-2" />
            <div className="text-xs font-semibold text-blue-400">Resultado Final do Treinamento</div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-100 mt-1 tabular-nums">
              {result.correctCount} de {result.total} acertos ({result.percentage}%)
            </h3>
            <p className="text-sm font-bold text-amber-400 mt-1">
              Classificação: {result.rankTitle}
            </p>
            <button
              type="button"
              onClick={handleRestart}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Refazer Treinamento</span>
            </button>
          </div>

          {/* Full Answer Review */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-zinc-300">
              Gabarito e Explicações Técnicas
            </h4>
            {QUIZ_QUESTIONS.map((q, idx) => {
              const userAns = answers[q.id];
              const gotRight = userAns === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border ${
                    gotRight
                      ? 'bg-emerald-950/20 border-emerald-500/30'
                      : 'bg-red-950/20 border-red-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs sm:text-sm font-bold text-zinc-100">
                      {idx + 1}. {q.question}
                    </div>
                    <span
                      className={`text-xs font-bold whitespace-nowrap shrink-0 ${
                        gotRight ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {gotRight ? 'Correto' : 'Revisar'}
                    </span>
                  </div>
                  <div className="text-xs text-emerald-300 mt-1.5">
                    <strong>Resposta certa:</strong> {q.options[q.correctIndex]}
                  </div>
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#09090b] border border-[#27272a] p-5 sm:p-6 space-y-5">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-blue-400">
              Tema: {currentQuestion.topic}
            </span>
            <span className="font-mono text-zinc-400 tabular-nums">
              Pergunta {currentIndex + 1} de {QUIZ_QUESTIONS.length} · Acertos atuais:{' '}
              <strong className="text-emerald-400">{result.correctCount}</strong>
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-150"
              style={{ width: `${Math.round(((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100)}%` }}
            />
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-zinc-100 leading-snug">
            {currentQuestion.question}
          </h3>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;

              let optionStyle =
                'bg-[#18181b] border-[#27272a] text-zinc-200 hover:border-blue-500';
              if (isAnswered) {
                if (isCorrectOption) {
                  optionStyle =
                    'bg-emerald-950/40 border-emerald-500 text-emerald-200';
                } else if (isSelected && !isCorrectOption) {
                  optionStyle = 'bg-red-950/40 border-red-500 text-red-200';
                } else {
                  optionStyle = 'bg-[#18181b] border-[#27272a] text-zinc-500';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full flex items-center justify-between gap-3 ${
                    workshopMode ? 'p-4 text-sm' : 'p-3.5 text-xs sm:text-sm'
                  } rounded-xl border text-left font-medium transition-all ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer'
                  } ${optionStyle}`}
                >
                  <span>{opt}</span>
                  {isAnswered && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-4 rounded-xl bg-[#18181b] border border-blue-500/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                <strong
                  className={
                    selectedOption === currentQuestion.correctIndex
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }
                >
                  {selectedOption === currentQuestion.correctIndex
                    ? 'Acertou!'
                    : 'Atenção técnica:'}
                </strong>{' '}
                {currentQuestion.explanation}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIndex + 1 < QUIZ_QUESTIONS.length
                    ? 'Próxima Pergunta'
                    : 'Ver Pontuação Final'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
