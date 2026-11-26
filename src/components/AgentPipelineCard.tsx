import React from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Eye,
  HeartHandshake,
  Layers,
  Loader2,
  Route,
  Sparkles,
} from 'lucide-react';
import { Language, PipelineStepState } from '../types';
import { UI_COPY } from '../i18n';
import { MascotAvatar } from './MascotAvatar';

interface AgentPipelineCardProps {
  steps: PipelineStepState[];
  isRunning: boolean;
  language: Language;
}

const AGENT_ICONS = {
  1: Route,
  2: Eye,
  3: Layers,
  4: HeartHandshake,
};

const AGENT_ACCENTS = {
  1: {
    activeBg: 'bg-indigo-50 border-indigo-200',
    iconBg: 'bg-indigo-100 text-indigo-700',
    badge: 'bg-indigo-100/90 text-indigo-800',
  },
  2: {
    activeBg: 'bg-sky-50 border-sky-200',
    iconBg: 'bg-sky-100 text-sky-700',
    badge: 'bg-sky-100/90 text-sky-800',
  },
  3: {
    activeBg: 'bg-emerald-50 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
    badge: 'bg-emerald-100/90 text-emerald-800',
  },
  4: {
    activeBg: 'bg-rose-50 border-rose-200',
    iconBg: 'bg-rose-100 text-rose-700',
    badge: 'bg-rose-100/90 text-rose-800',
  },
};

export const AgentPipelineCard: React.FC<AgentPipelineCardProps> = ({
  steps,
  isRunning,
  language,
}) => {
  const copy = UI_COPY[language];
  const doneCount = steps.filter((s) => s.status === 'done').length;
  const runningCount = steps.filter((s) => s.status === 'running').length;
  const progressPct = Math.min(100, Math.round(((doneCount + runningCount * 0.45) / 4) * 100));

  return (
    <section
      aria-label="4-Agent Orchestration Pipeline"
      className="bg-white rounded-3xl border border-[#E2ECE8] p-4 sm:p-5 shadow-xs no-print"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-3">
          <MascotAvatar size="sm" pulsing={isRunning} />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                {copy.pipelineTitle}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  isRunning
                    ? 'bg-emerald-100 text-emerald-800'
                    : doneCount === 4
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {isRunning ? `${doneCount}/4 Active` : doneCount === 4 ? '4/4 Complete' : 'Ready'}
              </span>
            </div>
            <p className="text-xs text-slate-500">{copy.pipelineSubtitle}</p>
          </div>
        </div>

        <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
          {progressPct}%
        </div>
      </div>

      {/* Animated Progress Bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-emerald-500 to-teal-400 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${Math.max(progressPct, isRunning ? 12 : 0)}%` }}
        />
      </div>

      {/* 4 Agents Sequential Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {steps.map((step) => {
          const Icon = AGENT_ICONS[step.id];
          const accent = AGENT_ACCENTS[step.id];
          const isStepRunning = step.status === 'running';
          const isStepDone = step.status === 'done';

          return (
            <div
              key={step.id}
              className={`rounded-2xl border p-3 transition-all duration-300 ${
                isStepRunning
                  ? `${accent.activeBg} shadow-xs scale-[1.01]`
                  : isStepDone
                  ? 'bg-[#ECFDF5]/65 border-emerald-200'
                  : 'bg-[#F7FAF9] border-[#E2ECE8] opacity-80'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    isStepDone
                      ? 'bg-emerald-500 text-white'
                      : isStepRunning
                      ? accent.iconBg
                      : 'bg-white text-slate-400 border border-[#E2ECE8]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {step.name}
                    </span>
                    <span className="shrink-0">
                      {isStepDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : isStepRunning ? (
                        <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
                      ) : (
                        <CircleDashed className="w-4 h-4 text-slate-300" />
                      )}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    {step.detail}
                  </p>

                  {step.badges && step.badges.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {step.badges.map((badge, i) => (
                        <span
                          key={i}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${accent.badge}`}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
