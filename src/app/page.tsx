'use client';

import React, { useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar, MobileNav } from '@/components/Navigation';
import { MediaStudio } from '@/components/MediaStudio';
import { PersonaCard } from '@/components/PersonaCard';
import { PreviewModal } from '@/components/PreviewModal';
import { PersonaLab } from '@/components/PersonaLab';
import { PlatformsView } from '@/components/PlatformsView';
import { ToastContainer } from '@/components/Toast';
import { usePersonas } from '@/hooks/use-personas';
import {
  PHOTO_FILTERS,
  type AspectPreset,
  type PhotoFilterId,
  type PreviewPlatform,
  type ToastMessage,
  type ViewTab,
} from '@/types/social';

export default function Dashboard() {
  const [activeView, setActiveView] = useState<ViewTab>('dashboard');
  const { personas, setPersonas, resetPersonas } = usePersonas();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [aspectPreset, setAspectPreset] = useState<AspectPreset>('original');
  const [personaFilters, setPersonaFilters] = useState<Record<string, PhotoFilterId>>({});
  const [personaImages, setPersonaImages] = useState<Record<string, string>>({});
  const [transformingIds, setTransformingIds] = useState<Record<string, boolean>>({});
  const [generatedCaptions, setGeneratedCaptions] = useState<Record<string, string>>({});
  const [generatingIds, setGeneratingIds] = useState<Record<string, boolean>>({});
  const [fallbackIds, setFallbackIds] = useState<Record<string, boolean>>({});
  const [publishingState, setPublishingState] = useState<Record<string, boolean>>({});
  const [publishingAllIds, setPublishingAllIds] = useState<Record<string, boolean>>({});
  const [publishedState, setPublishedState] = useState<Record<string, boolean>>({});
  const [previewData, setPreviewData] = useState<{ id: string; type: PreviewPlatform } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pushToast = useCallback(
    (type: ToastMessage['type'], title: string, detail?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, detail }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getPersonaFilter = (personaId: string): PhotoFilterId => {
    if (personaFilters[personaId]) return personaFilters[personaId];
    const found = personas.find((p) => p.id === personaId);
    return found?.defaultFilter || 'original';
  };

  const getPersonaImage = (personaId: string): string | null => {
    return personaImages[personaId] || selectedImage;
  };

  const handleSelectFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSelectedImage(ev.target?.result as string);
      setPersonaImages({});
      setPublishedState({});
    };
    reader.readAsDataURL(file);
  };

  const processImageForExport = (
    sourceDataUrl: string,
    ratio: AspectPreset,
    cssFilter: string
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!canvasRef.current) {
        reject(new Error('Canvas unavailable'));
        return;
      }
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.src = sourceDataUrl;
      img.onload = () => {
        let tw = img.width;
        let th = img.height;
        let outW = img.width;
        let outH = img.height;

        if (ratio !== 'original') {
          const targetRatio = ratio === '1:1' ? 1 : 0.8;
          if (img.width / img.height > targetRatio) {
            tw = img.height * targetRatio;
          } else {
            th = img.width / targetRatio;
          }
          outW = 1080;
          outH = ratio === '1:1' ? 1080 : 1350;
        }

        canvas.width = outW;
        canvas.height = outH;
        if (ctx) {
          ctx.filter = cssFilter;
          ctx.drawImage(
            img,
            (img.width - tw) / 2,
            (img.height - th) / 2,
            tw,
            th,
            0,
            0,
            outW,
            outH
          );
          ctx.filter = 'none';
        }
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.onerror = () => reject(new Error('Failed to load image'));
    });
  };

  const downloadProcessedImage = async (ratio: '1:1' | '4:5') => {
    if (!selectedImage) return;
    try {
      const dataUrl = await processImageForExport(selectedImage, ratio, 'none');
      const link = document.createElement('a');
      link.download = `social-${ratio}.jpg`;
      link.href = dataUrl;
      link.click();
      pushToast('success', `已下載 ${ratio} 裁切圖片`);
    } catch {
      pushToast('error', '圖片裁切失敗');
    }
  };

  const handleTransformImage = async (personaId: string) => {
    if (!selectedImage) return;
    const persona = personas.find((p) => p.id === personaId);
    setTransformingIds((prev) => ({ ...prev, [personaId]: true }));

    try {
      const res = await fetch('/api/transform-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: selectedImage,
          stylePrompt: persona?.prompt || persona?.label,
        }),
      });
      const data = await res.json();
      if (res.ok && data.image) {
        setPersonaImages((prev) => ({ ...prev, [personaId]: data.image }));
        pushToast('success', `${persona?.name || ''} AI 修圖完成`);
      } else {
        pushToast('error', 'AI 修圖失敗', data.error);
      }
    } catch {
      pushToast('error', 'AI 修圖連線失敗');
    } finally {
      setTransformingIds((prev) => ({ ...prev, [personaId]: false }));
    }
  };

  const handleGenerateAI = async () => {
    if (!selectedImage) return;

    const nextGenerating: Record<string, boolean> = {};
    personas.forEach((p) => {
      nextGenerating[p.id] = true;
    });
    setGeneratingIds(nextGenerating);
    setFallbackIds({});

    const results = await Promise.allSettled(
      personas.map(async (p) => {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: selectedImage,
            customPrompt: p.prompt,
            language: p.lang,
            personaName: p.name,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || '生成失敗');
        }
        return { id: p.id, content: data.content as string, isFallback: Boolean(data.isFallback) };
      })
    );

    const captionsPatch: Record<string, string> = {};
    const fallbackPatch: Record<string, boolean> = {};
    let fallbackCount = 0;

    results.forEach((result, idx) => {
      const persona = personas[idx];
      if (result.status === 'fulfilled') {
        captionsPatch[persona.id] = result.value.content;
        if (result.value.isFallback) {
          fallbackPatch[persona.id] = true;
          fallbackCount++;
        }
      } else {
        captionsPatch[persona.id] = `生成失敗：${result.reason?.message || '請稍後再試'}`;
        fallbackPatch[persona.id] = true;
        fallbackCount++;
      }
    });

    setGeneratedCaptions((prev) => ({ ...prev, ...captionsPatch }));
    setFallbackIds(fallbackPatch);
    setGeneratingIds({});

    if (fallbackCount === 0) {
      pushToast('success', '全部 Persona 文案已生成');
    } else {
      pushToast('info', `已完成生成（${fallbackCount} 個使用了後備文案）`);
    }
  };

  const getPreparedImageForPersona = async (personaId: string): Promise<string> => {
    const baseImg = getPersonaImage(personaId);
    if (!baseImg) throw new Error('No image selected');
    const filterId = getPersonaFilter(personaId);
    const cssFilter = PHOTO_FILTERS.find((f) => f.id === filterId)?.cssFilter || 'none';
    if (aspectPreset === 'original' && cssFilter === 'none') {
      return baseImg;
    }
    return processImageForExport(baseImg, aspectPreset, cssFilter);
  };

  const handlePublish = async (personaId: string, platform: PreviewPlatform) => {
    const caption = generatedCaptions[personaId]?.trim();
    if (!caption || !selectedImage) return;

    const key = `${personaId}:${platform}`;
    setPublishingState((prev) => ({ ...prev, [key]: true }));

    try {
      const imageToSend = await getPreparedImageForPersona(personaId);
      const endpoint =
        platform === 'ig'
          ? '/api/ig/publish'
          : platform === 'threads'
          ? '/api/threads/publish'
          : '/api/fb/publish';

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: caption, imageBase64: imageToSend }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setPublishedState((prev) => ({ ...prev, [key]: true }));
        pushToast('success', data.message || `${platform.toUpperCase()} 發佈成功！`);
      } else {
        pushToast(
          'error',
          `${platform.toUpperCase()} 發佈失敗`,
          data.error || JSON.stringify(data.details || '')
        );
      }
    } catch {
      pushToast('error', `${platform.toUpperCase()} 發佈失敗`, '請檢查網路連線或伺服器狀態。');
    } finally {
      setPublishingState((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handlePublishAll = async (personaId: string) => {
    const caption = generatedCaptions[personaId]?.trim();
    if (!caption || !selectedImage) return;

    setPublishingAllIds((prev) => ({ ...prev, [personaId]: true }));

    try {
      const imageToSend = await getPreparedImageForPersona(personaId);
      const res = await fetch('/api/publish-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: caption,
          imageBase64: imageToSend,
          platforms: ['fb', 'ig', 'threads'],
        }),
      });
      const data = await res.json();
      const results = (data.results || {}) as Record<
        PreviewPlatform,
        { success: boolean; error?: string }
      >;

      const publishedPatch: Record<string, boolean> = {};
      const summaryParts: string[] = [];

      (['fb', 'ig', 'threads'] as PreviewPlatform[]).forEach((p) => {
        const r = results[p];
        if (r?.success) {
          publishedPatch[`${personaId}:${p}`] = true;
          summaryParts.push(`${p.toUpperCase()} ✓`);
        } else if (r) {
          summaryParts.push(`${p.toUpperCase()} ✗ (${r.error || '失敗'})`);
        }
      });

      setPublishedState((prev) => ({ ...prev, ...publishedPatch }));

      if (data.success) {
        pushToast('success', '多平台發佈完成', summaryParts.join(' · '));
      } else {
        pushToast('error', '多平台發佈失敗', summaryParts.join(' · ') || data.error);
      }
    } catch {
      pushToast('error', '多平台發佈失敗', '請檢查網路連線或伺服器狀態。');
    } finally {
      setPublishingAllIds((prev) => ({ ...prev, [personaId]: false }));
    }
  };

  const isAnyGenerating = Object.values(generatingIds).some(Boolean);
  const previewPersona = previewData
    ? personas.find((p) => p.id === previewData.id)
    : undefined;

  return (
    <div className="flex min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-indigo-500/30">
      <canvas ref={canvasRef} className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleSelectFile(file);
        }}
      />

      <Sidebar
        activeView={activeView}
        onSelect={setActiveView}
        personaCount={personas.length}
      />

      <main className="flex-1 flex flex-col min-w-0 relative">
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-40 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
        </div>

        <header className="sticky top-0 z-20 h-16 lg:h-20 border-b border-slate-800/60 bg-slate-950/75 backdrop-blur-xl px-6 lg:px-10 flex items-center justify-between">
          <p className="text-[11px] font-black tracking-[0.2em] uppercase text-slate-400">
            {activeView === 'dashboard'
              ? 'Content Studio'
              : activeView === 'settings'
              ? 'AI Lab'
              : 'Platforms'}
          </p>
          <div className="text-[11px] text-slate-500 font-medium hidden sm:block">
            {personas.length} 個活躍 Persona
          </div>
        </header>

        <div className="relative z-10 flex-1 overflow-y-auto p-6 lg:p-10">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' ? (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-7xl mx-auto space-y-8 pb-28"
              >
                <MediaStudio
                  selectedImage={selectedImage}
                  aspectPreset={aspectPreset}
                  isGenerating={isAnyGenerating}
                  onSelectFile={handleSelectFile}
                  onTriggerFilePicker={() => fileInputRef.current?.click()}
                  onReset={() => {
                    setSelectedImage(null);
                    setPersonaImages({});
                    setGeneratedCaptions({});
                    setPublishedState({});
                    setFallbackIds({});
                    setAspectPreset('original');
                  }}
                  onGenerateAll={handleGenerateAI}
                  onAspectChange={setAspectPreset}
                  onDownloadCropped={downloadProcessedImage}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {personas.map((p, idx) => (
                    <PersonaCard
                      key={p.id}
                      persona={p}
                      index={idx}
                      caption={generatedCaptions[p.id] || ''}
                      activeFilter={getPersonaFilter(p.id)}
                      previewImage={getPersonaImage(p.id)}
                      isGenerating={Boolean(generatingIds[p.id])}
                      isTransformingImage={Boolean(transformingIds[p.id])}
                      isPublishingAll={Boolean(publishingAllIds[p.id])}
                      isFallback={Boolean(fallbackIds[p.id])}
                      publishingState={publishingState}
                      publishedState={publishedState}
                      hasImage={Boolean(selectedImage)}
                      onCaptionChange={(value) =>
                        setGeneratedCaptions((prev) => ({ ...prev, [p.id]: value }))
                      }
                      onFilterChange={(filterId) =>
                        setPersonaFilters((prev) => ({ ...prev, [p.id]: filterId }))
                      }
                      onTransformImage={() => handleTransformImage(p.id)}
                      onCopy={() => {
                        navigator.clipboard.writeText(generatedCaptions[p.id] || '');
                        pushToast('success', '已複製文案到剪貼簿');
                      }}
                      onPreview={(type) => setPreviewData({ id: p.id, type })}
                      onPublish={(platform) => handlePublish(p.id, platform)}
                      onPublishAll={() => handlePublishAll(p.id)}
                    />
                  ))}
                </div>
              </motion.div>
            ) : activeView === 'settings' ? (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <PersonaLab
                  personas={personas}
                  onChange={setPersonas}
                  onResetDefaults={() => {
                    resetPersonas();
                    pushToast('info', '已重設為預設 Persona');
                  }}
                  onNotifySave={() => pushToast('success', 'Persona 設定已儲存')}
                />
              </motion.div>
            ) : (
              <motion.div
                key="platforms"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <PlatformsView
                  onConnectMeta={() =>
                    window.open('/api/auth/meta/login?provider=meta', '_blank', 'width=600,height=700')
                  }
                  onConnectThreads={() =>
                    window.open('/api/auth/meta/login?provider=threads', '_blank', 'width=600,height=700')
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <MobileNav activeView={activeView} onSelect={setActiveView} />

      <PreviewModal
        preview={previewData}
        personaName={previewPersona?.name || 'leomarketing'}
        image={previewData ? getPersonaImage(previewData.id) : selectedImage}
        caption={previewData ? generatedCaptions[previewData.id] || '' : ''}
        onChangePlatform={(type) =>
          previewData && setPreviewData({ ...previewData, type })
        }
        onClose={() => setPreviewData(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
