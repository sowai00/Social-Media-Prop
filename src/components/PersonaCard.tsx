'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  Globe,
  Loader2,
  MessageCircle,
  Send,
  Wand2,
} from 'lucide-react';
import { ICON_MAP } from '@/lib/icons';
import {
  PHOTO_FILTERS,
  type Persona,
  type PhotoFilterId,
  type PreviewPlatform,
} from '@/types/social';

interface PersonaCardProps {
  persona: Persona;
  index: number;
  caption: string;
  activeFilter: PhotoFilterId;
  previewImage: string | null;
  isGenerating: boolean;
  isTransformingImage: boolean;
  isPublishingAll: boolean;
  isFallback?: boolean;
  publishingState: Record<string, boolean>;
  publishedState: Record<string, boolean>;
  hasImage: boolean;
  onCaptionChange: (value: string) => void;
  onFilterChange: (filterId: PhotoFilterId) => void;
  onTransformImage: () => void;
  onCopy: () => void;
  onPreview: (platform: PreviewPlatform) => void;
  onPublish: (platform: PreviewPlatform) => void;
  onPublishAll: () => void;
}

export function PersonaCard({
  persona,
  index,
  caption,
  activeFilter,
  previewImage,
  isGenerating,
  isTransformingImage,
  isPublishingAll,
  isFallback,
  publishingState,
  publishedState,
  hasImage,
  onCaptionChange,
  onFilterChange,
  onTransformImage,
  onCopy,
  onPreview,
  onPublish,
  onPublishAll,
}: PersonaCardProps) {
  const Icon = ICON_MAP[persona.icon] || ICON_MAP.Sparkles;
  const charCount = caption.length;
  const overThreadsLimit = charCount > 500;
  const currentCssFilter =
    PHOTO_FILTERS.find((f) => f.id === activeFilter)?.cssFilter || 'none';

  const renderPublishBtn = (
    platform: PreviewPlatform,
    label: string,
    classes: string
  ) => {
    const key = `${persona.id}:${platform}`;
    const loading = publishingState[key] || isPublishingAll;
    const done = publishedState[key];

    return (
      <button
        type="button"
        disabled={loading || !caption.trim() || !hasImage}
        onClick={() => onPublish(platform)}
        className={`flex-1 min-w-[30%] py-2 px-2 rounded-xl text-[11px] font-bold uppercase tracking-wide border transition-all flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed ${classes}`}
      >
        {loading ? (
          <Loader2 size={12} className="animate-spin" />
        ) : done ? (
          <Check size={12} />
        ) : null}
        <span>{done ? `${label} ✓` : label}</span>
      </button>
    );
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="p-6 rounded-3xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-md flex flex-col h-[560px] hover:border-slate-700/80 transition-colors"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${persona.color} text-white flex items-center justify-center shadow-lg shrink-0`}
          >
            <Icon size={20} />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-black text-white truncate">{persona.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {persona.label}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">{persona.lang}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onPreview('ig')}
            title="Instagram Preview"
            className="p-2 rounded-xl text-slate-500 hover:text-pink-400 hover:bg-slate-800/70 transition-colors"
          >
            <Camera size={16} />
          </button>
          <button
            type="button"
            onClick={() => onPreview('threads')}
            title="Threads Preview"
            className="p-2 rounded-xl text-slate-500 hover:text-indigo-400 hover:bg-slate-800/70 transition-colors"
          >
            <MessageCircle size={16} />
          </button>
          <button
            type="button"
            onClick={() => onPreview('fb')}
            title="Facebook Preview"
            className="p-2 rounded-xl text-slate-500 hover:text-blue-400 hover:bg-slate-800/70 transition-colors"
          >
            <Globe size={16} />
          </button>
        </div>
      </div>

      {/* Style Filter + AI Restyle Bar */}
      {hasImage && previewImage && (
        <div className="mb-3 p-2.5 rounded-2xl bg-slate-950/60 border border-slate-800/70 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage}
              alt={`${persona.name} styled`}
              style={{ filter: currentCssFilter }}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                相片風格濾鏡
              </span>
              <button
                type="button"
                disabled={isTransformingImage}
                onClick={onTransformImage}
                className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/30 hover:bg-purple-500/25 flex items-center gap-1 transition-colors disabled:opacity-50"
                title="使用 Gemini AI 生成專屬風格相片"
              >
                {isTransformingImage ? (
                  <Loader2 size={10} className="animate-spin" />
                ) : (
                  <Wand2 size={10} />
                )}
                AI 修圖
              </button>
            </div>
            <div className="flex gap-1 overflow-x-auto pb-0.5">
              {PHOTO_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onFilterChange(f.id)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold whitespace-nowrap transition-colors ${
                    activeFilter === f.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fallback Warning */}
      {isFallback && (
        <div className="mb-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] flex items-center gap-1.5">
          <AlertTriangle size={13} className="shrink-0" />
          <span className="truncate">AI 使用了後備文案，請檢查內容</span>
        </div>
      )}

      {/* Editable Caption */}
      <div className="flex-1 relative flex flex-col min-h-0">
        <textarea
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder={
            isGenerating
              ? '正在分析圖片並撰寫文案...'
              : '上傳圖片並點擊「一鍵生成全部文案」，或在此直接輸入貼文...'
          }
          disabled={isGenerating}
          className="flex-1 w-full bg-slate-950/70 rounded-2xl p-4 pb-10 text-sm text-slate-200 placeholder:text-slate-600 leading-relaxed border border-slate-800/80 resize-none focus:outline-none focus:border-indigo-500/60 transition-colors"
        />

        <div className="absolute bottom-3 left-4 right-3 flex items-center justify-between pointer-events-none">
          <span
            className={`text-[10px] font-mono ${
              overThreadsLimit ? 'text-amber-400' : 'text-slate-500'
            }`}
          >
            {charCount} 字{overThreadsLimit ? ' (超過 Threads 500 字上限)' : ''}
          </span>
          {caption && (
            <button
              type="button"
              onClick={onCopy}
              className="pointer-events-auto p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
              title="Copy caption"
            >
              <Copy size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Publish Actions */}
      <div className="mt-3.5 space-y-2">
        <div className="flex gap-2">
          {renderPublishBtn(
            'fb',
            'FB Page',
            'bg-blue-500/10 text-blue-400 border-blue-500/25 hover:bg-blue-600 hover:text-white'
          )}
          {renderPublishBtn(
            'ig',
            'IG Post',
            'bg-pink-500/10 text-pink-400 border-pink-500/25 hover:bg-pink-600 hover:text-white'
          )}
          {renderPublishBtn(
            'threads',
            'Threads',
            'bg-indigo-500/10 text-indigo-400 border-indigo-500/25 hover:bg-indigo-600 hover:text-white'
          )}
        </div>

        <button
          type="button"
          disabled={isPublishingAll || !caption.trim() || !hasImage}
          onClick={onPublishAll}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider bg-gradient-to-r from-indigo-600/90 to-pink-600/90 hover:from-indigo-500 hover:to-pink-500 text-white flex items-center justify-center gap-2 transition-all disabled:opacity-35 disabled:cursor-not-allowed shadow-md"
        >
          {isPublishingAll ? (
            <>
              <Loader2 size={14} className="animate-spin" /> 同步發佈中...
            </>
          ) : (
            <>
              <Send size={13} /> 一鍵全平台發佈 (FB + IG + Threads)
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}
