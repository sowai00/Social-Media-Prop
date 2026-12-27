'use client';

import React, { useState } from 'react';
import { Camera, Download, Loader2, RotateCcw, Upload, Zap } from 'lucide-react';
import { DEMO_SAMPLE_PHOTOS } from '@/lib/demo-data';
import type { AspectPreset } from '@/types/social';

interface MediaStudioProps {
  selectedImage: string | null;
  aspectPreset: AspectPreset;
  isGenerating: boolean;
  onSelectFile: (file: File) => void;
  onSelectSamplePhoto: (path: string) => void;
  onTriggerFilePicker: () => void;
  onReset: () => void;
  onGenerateAll: () => void;
  onAspectChange: (preset: AspectPreset) => void;
  onDownloadCropped: (ratio: '1:1' | '4:5') => void;
}

export function MediaStudio({
  selectedImage,
  aspectPreset,
  isGenerating,
  onSelectFile,
  onSelectSamplePhoto,
  onTriggerFilePicker,
  onReset,
  onGenerateAll,
  onAspectChange,
  onDownloadCropped,
}: MediaStudioProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onSelectFile(file);
    }
  };

  const aspectClass =
    aspectPreset === '1:1'
      ? 'aspect-square max-w-sm'
      : aspectPreset === '4:5'
      ? 'aspect-[4/5] max-w-xs'
      : 'max-h-[360px]';

  return (
    <section
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !selectedImage && onTriggerFilePicker()}
      className={`relative rounded-3xl border transition-all duration-300 overflow-hidden ${
        selectedImage
          ? 'border-slate-800/80 bg-slate-900/40 p-6 md:p-8'
          : isDragging
          ? 'border-indigo-400 bg-indigo-950/20 min-h-[280px] flex items-center justify-center cursor-pointer'
          : 'border-dashed border-slate-700/80 bg-slate-900/20 hover:border-indigo-500/60 hover:bg-slate-900/40 min-h-[280px] flex items-center justify-center cursor-pointer'
      }`}
    >
      {selectedImage ? (
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="w-full lg:w-1/2 flex flex-col items-center">
            <div className={`overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl ${aspectClass}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedImage}
                alt="Uploaded media preview"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="w-full lg:w-1/2 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-indigo-400 mb-2">
                <Camera size={13} /> Media Ready
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight">
                準備好生成各平台貼文
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                系統會同時為所有 Persona 生成專屬文案，你可以選擇預覽比例或下載裁切版本。
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                預覽及下載比例 (Aspect Ratio)
              </p>
              <div className="flex flex-wrap gap-2">
                {(['original', '1:1', '4:5'] as AspectPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onAspectChange(preset)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                      aspectPreset === preset
                        ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
                        : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {preset === 'original' ? '原圖 Original' : preset === '1:1' ? '1:1 正方形' : '4:5 IG 直向'}
                  </button>
                ))}
                {aspectPreset !== 'original' && (
                  <button
                    type="button"
                    onClick={() => onDownloadCropped(aspectPreset)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    <Download size={13} /> 下載 {aspectPreset}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onGenerateAll}
                disabled={isGenerating}
                className="flex-1 min-w-[200px] px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl text-sm font-black flex items-center justify-center gap-2.5 shadow-xl shadow-indigo-600/25 transition-all disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> 並行生成中...
                  </>
                ) : (
                  <>
                    <Zap size={18} /> 一鍵生成全部文案
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onTriggerFilePicker}
                className="px-4 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-2xl text-xs font-bold transition-colors"
              >
                換相片
              </button>

              <button
                type="button"
                onClick={onReset}
                className="px-4 py-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                title="Clear image"
              >
                <RotateCcw size={14} /> 重設
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-500 font-semibold">試用示範相片：</span>
              {DEMO_SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSamplePhoto(sample.path)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center space-y-5 p-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 shadow-inner">
            <Upload size={28} />
          </div>
          <div>
            <p className="text-base font-bold text-slate-200">
              拖放相片到這裡，或點擊選擇圖片
            </p>
            <p className="text-xs text-slate-500 mt-1">
              支援 JPG、PNG、WebP — 一張相即可生成多個帳號風格貼文
            </p>
          </div>
          <div
            className="flex flex-wrap items-center justify-center gap-2 pt-1"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[11px] text-slate-500 font-semibold">或試用示範相片：</span>
            {DEMO_SAMPLE_PHOTOS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSamplePhoto(sample.path)}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
