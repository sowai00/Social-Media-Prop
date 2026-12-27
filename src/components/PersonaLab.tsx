'use client';

import React from 'react';
import { Languages, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { ICON_MAP, ICON_OPTIONS } from '@/lib/icons';
import { PERSONA_COLORS, type Persona } from '@/types/social';

interface PersonaLabProps {
  personas: Persona[];
  onChange: (next: Persona[]) => void;
  onResetDefaults: () => void;
  onNotifySave: () => void;
}

export function PersonaLab({
  personas,
  onChange,
  onResetDefaults,
  onNotifySave,
}: PersonaLabProps) {
  const updateAt = (index: number, patch: Partial<Persona>) => {
    const next = personas.map((p, i) => (i === index ? { ...p, ...patch } : p));
    onChange(next);
  };

  const handleAdd = () => {
    onChange([
      ...personas,
      {
        id: `persona-${Date.now()}`,
        name: 'New Persona',
        icon: 'Sparkles',
        color: 'from-emerald-500 to-teal-600',
        label: '自訂',
        lang: 'zh-HK',
        prompt: '以地道香港粵語撰寫自然、有吸引力嘅社交媒體貼文。',
      },
    ]);
  };

  const handleRemove = (id: string) => {
    if (personas.length <= 1) return;
    onChange(personas.filter((p) => p.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Persona Laboratory
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            所有變更會自動儲存在本地瀏覽器 (`localStorage`)，重新整理亦唔會遺失。
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDefaults}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw size={14} /> 重設預設
          </button>
          <button
            type="button"
            onClick={handleAdd}
            className="px-5 py-2.5 bg-white hover:bg-slate-200 text-slate-950 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-lg transition-colors"
          >
            <Plus size={15} /> 新增風格
          </button>
        </div>
      </div>

      <div className="grid gap-5">
        {personas.map((p, i) => {
          const CurrentIcon = ICON_MAP[p.icon] || ICON_MAP.Sparkles;
          return (
            <div
              key={p.id}
              className="p-6 md:p-8 bg-slate-900/50 border border-slate-800/80 rounded-3xl space-y-5 relative"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${p.color} text-white flex items-center justify-center shrink-0`}
                  >
                    <CurrentIcon size={20} />
                  </div>
                  <input
                    className="bg-transparent text-xl font-black text-white outline-none border-b border-transparent focus:border-indigo-500/50 pb-0.5 flex-1 min-w-0"
                    value={p.name}
                    onChange={(e) => updateAt(i, { name: e.target.value })}
                    placeholder="Persona Name"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    className="w-20 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 outline-none focus:border-indigo-500/50"
                    value={p.label}
                    onChange={(e) => updateAt(i, { label: e.target.value })}
                    placeholder="標籤"
                  />

                  <div className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
                    <Languages size={14} className="text-slate-500" />
                    <select
                      className="bg-transparent text-slate-200 text-xs outline-none font-bold cursor-pointer"
                      value={p.lang}
                      onChange={(e) => updateAt(i, { lang: e.target.value })}
                    >
                      <option value="zh-HK">廣東話 (Cantonese)</option>
                      <option value="zh-TW">繁體中文 (Traditional)</option>
                      <option value="en-US">English (US)</option>
                      <option value="ja-JP">日本語 (Japanese)</option>
                    </select>
                  </div>

                  {personas.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemove(p.id)}
                      className="p-2.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl hover:bg-rose-500 hover:text-white transition-colors"
                      title="Delete Persona"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              {/* Icon & Color Pickers */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ICON_OPTIONS.map((iconName) => {
                    const Ic = ICON_MAP[iconName];
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => updateAt(i, { icon: iconName })}
                        className={`p-2 rounded-xl border transition-all ${
                          p.icon === iconName
                            ? 'bg-indigo-600/20 border-indigo-500/60 text-indigo-300'
                            : 'bg-slate-950/60 border-slate-800/80 text-slate-500 hover:text-slate-300'
                        }`}
                        title={iconName}
                      >
                        <Ic size={14} />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  {PERSONA_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => updateAt(i, { color: c.value })}
                      className={`w-6 h-6 rounded-full bg-gradient-to-br ${c.value} transition-transform ${
                        p.color === c.value ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                      }`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <textarea
                className="w-full h-28 bg-slate-950/80 p-4 rounded-2xl text-sm text-slate-300 border border-slate-800 outline-none resize-none focus:border-indigo-500/50 transition-colors"
                value={p.prompt}
                onChange={(e) => updateAt(i, { prompt: e.target.value })}
                placeholder="System Prompt..."
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onNotifySave}
                  className="px-4 py-2 bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <Save size={14} /> 已自動儲存
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
