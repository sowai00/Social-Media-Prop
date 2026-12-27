'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MessageCircle, Send, Share2, ThumbsUp, X } from 'lucide-react';
import type { PreviewPlatform } from '@/types/social';

interface PreviewModalProps {
  preview: { id: string; type: PreviewPlatform } | null;
  personaName: string;
  image: string | null;
  caption: string;
  onChangePlatform: (type: PreviewPlatform) => void;
  onClose: () => void;
}

export function PreviewModal({
  preview,
  personaName,
  image,
  caption,
  onChangePlatform,
  onClose,
}: PreviewModalProps) {
  return (
    <AnimatePresence>
      {preview && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[100] flex flex-col items-center justify-center p-4"
          onClick={onClose}
        >
          {/* Platform Switcher */}
          <div
            className="mb-4 flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(['ig', 'threads', 'fb'] as PreviewPlatform[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onChangePlatform(p)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                  preview.type === p
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p === 'ig' ? 'Instagram' : p === 'threads' ? 'Threads' : 'Facebook'}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl"
              aria-label="Close preview"
            >
              <X size={16} />
            </button>
          </div>

          <motion.div
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.94 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[400px] rounded-3xl overflow-hidden shadow-2xl ${
              preview.type === 'threads'
                ? 'bg-black text-white border border-slate-800'
                : 'bg-white text-slate-900'
            }`}
          >
            {/* Header */}
            <div
              className={`px-5 py-4 flex items-center gap-3 border-b ${
                preview.type === 'threads' ? 'border-slate-800' : 'border-slate-100'
              }`}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{personaName}</p>
                <p className="text-[11px] opacity-60">
                  {preview.type === 'ig'
                    ? 'Instagram Post'
                    : preview.type === 'threads'
                    ? 'Threads · 1m'
                    : 'Facebook Page · Public'}
                </p>
              </div>
            </div>

            {/* Facebook puts caption above image */}
            {preview.type === 'fb' && (
              <div className="px-5 py-3 text-sm leading-relaxed whitespace-pre-wrap">
                {caption || '尚未生成貼文內容。'}
              </div>
            )}

            {/* Media */}
            <div className="aspect-square bg-slate-900/10 overflow-hidden flex items-center justify-center">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="Post preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs opacity-50">尚未上傳圖片</span>
              )}
            </div>

            {/* Footer / Caption */}
            <div className="p-5 space-y-3">
              {preview.type === 'fb' ? (
                <div className="flex items-center justify-around pt-1 border-t border-slate-100 text-slate-600 text-xs font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ThumbsUp size={16} /> 讚好
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MessageCircle size={16} /> 留言
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Share2 size={16} /> 分享
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex gap-5">
                    <Heart size={20} />
                    <MessageCircle size={20} />
                    <Send size={20} />
                  </div>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto">
                    <span className="font-bold mr-2">{personaName}</span>
                    {caption || '尚未生成貼文內容。'}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
