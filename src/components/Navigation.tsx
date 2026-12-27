'use client';

import React from 'react';
import { LayoutDashboard, Languages, Link as LinkIcon, Sparkles } from 'lucide-react';
import type { ViewTab } from '@/types/social';

interface NavigationProps {
  activeView: ViewTab;
  onSelect: (view: ViewTab) => void;
  personaCount: number;
}

const NAV_ITEMS: { id: ViewTab; label: string; sub: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Content Studio', sub: '創作與發佈', icon: LayoutDashboard },
  { id: 'settings', label: 'AI Lab', sub: '風格設定', icon: Languages },
  { id: 'platforms', label: 'Platforms', sub: '帳號連結', icon: LinkIcon },
];

export function Sidebar({ activeView, onSelect, personaCount }: NavigationProps) {
  return (
    <aside className="w-72 shrink-0 border-r border-slate-800/60 bg-slate-950/70 backdrop-blur-2xl hidden lg:flex flex-col justify-between p-6">
      <div>
        <div className="flex items-center gap-3 px-2 pt-2 pb-8">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Sparkles size={19} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-white">SOCIAL PROP</h1>
            <p className="text-[11px] text-slate-400 font-medium">HK Creator Hub</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all text-left ${
                  active
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>
                    <span className="block text-xs font-bold tracking-wide uppercase">
                      {item.label}
                    </span>
                    <span
                      className={`block text-[11px] ${
                        active ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {item.sub}
                    </span>
                  </span>
                </span>
                {item.id === 'settings' && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {personaCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/70 text-xs text-slate-400 space-y-1">
        <p className="font-semibold text-slate-200">一圖多風格發佈</p>
        <p className="text-[11px] leading-relaxed text-slate-500">
          上傳一張相片，並行生成各個 Persona 專屬粵語文案，一鍵同步到 IG、Threads 同 FB。
        </p>
      </div>
    </aside>
  );
}

export function MobileNav({ activeView, onSelect }: Omit<NavigationProps, 'personaCount'>) {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 border-t border-slate-800/80 bg-slate-950/90 backdrop-blur-xl px-4 py-2 flex items-center justify-around">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-colors ${
              active ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Icon size={18} />
            <span className="text-[10px] font-bold tracking-wider uppercase">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
