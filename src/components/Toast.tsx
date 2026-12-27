'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import type { ToastMessage } from '@/types/social';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-[120] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error'
              ? AlertCircle
              : Info;
          const colors =
            t.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-950/90 text-emerald-100'
              : t.type === 'error'
              ? 'border-rose-500/30 bg-rose-950/90 text-rose-100'
              : 'border-indigo-500/30 bg-slate-900/95 text-slate-100';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border backdrop-blur-xl shadow-2xl ${colors}`}
            >
              <Icon size={18} className="mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold leading-snug">{t.title}</p>
                {t.detail && (
                  <p className="text-[11px] opacity-80 mt-1 break-words leading-relaxed">
                    {t.detail}
                  </p>
                )}
              </div>
              <button
                onClick={() => onDismiss(t.id)}
                className="p-1 opacity-60 hover:opacity-100 transition-opacity"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
