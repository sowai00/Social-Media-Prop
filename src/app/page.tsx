'use client';

import React, { useState, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FlaskConical, KeyRound } from 'lucide-react';
import { Sidebar, MobileNav } from '@/components/Navigation';
import { MediaStudio } from '@/components/MediaStudio';
import { PersonaCard } from '@/components/PersonaCard';
import { PreviewModal } from '@/components/PreviewModal';
import { PersonaLab } from '@/components/PersonaLab';
import { PlatformsView } from '@/components/PlatformsView';
import { ToastContainer } from '@/components/Toast';
import { usePersonas } from '@/hooks/use-personas';
import { DEMO_SAMPLE_PHOTOS, getDemoCaption, loadImageUrlAsDataUrl } from '@/lib/demo-data';
import {
  PHOTO_FILTERS,
  type AspectPreset,
  type PhotoFilterId,
  type PreviewPlatform,
  type ToastMessage,
  type ViewTab,
} from '@/types/social';

const IS_DEMO_ONLY = process.env.NEXT_PUBLIC_DEMO_ONLY === 'true';

export default function Dashboard() {
  const [activeView, setActiveView] = useState<ViewTab>('dashboard');
  const { personas, setPersonas, resetPersonas } = usePersonas();
  const [demoMode, setDemoMode] = useState(IS_DEMO_ONLY);
  const [customGeminiKey, setCustomGeminiKey] = useState('');

  const [selectedImage, setSelectedImage] = useState<string | null>(() =>
    IS_DEMO_ONLY ? DEMO_SAMPLE_PHOTOS[0].path : null
  );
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

  const handleSelectSamplePhoto = async (path: string) => {
    try {
      const dataUrl = await loadImageUrlAsDataUrl(path);
      setSelectedImage(dataUrl);
      setPersonaImages({});
      setPublishedState({});
    } catch {
      setSelectedImage(path);
    }
  };

  const toggleDemoMode = () => {
    if (IS_DEMO_ONLY) {
      pushToast('info', '公開展示模式', '此網站設定為公開 Demo，如需連接真實帳號請自行部署。');
      return;
    }
    const next = !demoMode;
    setDemoMode(next);
    if (next) {
      if (!selectedImage) {
        void handleSelectSamplePhoto(DEMO_SAMPLE_PHOTOS[0].path);
      }
      pushToast('info', '已開啟 Try Demo Mode', '無需設定 Gemini 或 Meta API Key 即可試用完整流程。');
    } else {
      pushToast('info', '已切換回 Live Mode');
    }
  };

  const handleTransformImage = async (personaId: string) => {
    if (!selectedImage) return;
    const persona = personas.find((p) => p.id === personaId);
    setTransformingIds((prev) => ({ ...prev, [personaId]: true }));

    if (demoMode) {
      await new Promise((r) => setTimeout(r, 500));
      setPersonaFilters((prev) => ({
        ...prev,
        [personaId]: persona?.defaultFilter || 'warm-food',
      }));
      setTransformingIds((prev) => ({ ...prev, [personaId]: false }));
      pushToast('success', `[Demo] ${persona?.name || ''} 已套用模擬 AI 修圖風格`);
      return;
    }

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

    if (demoMode && !customGeminiKey.trim()) {
      await new Promise((r) => setTimeout(r, 600));
      const demoCaptions: Record<string, string> = {};
      personas.forEach((p) => {
        demoCaptions[p.id] = getDemoCaption(p);
      });
      setGeneratedCaptions((prev) => ({ ...prev, ...demoCaptions }));
      setGeneratingIds({});
      pushToast('success', '[Demo] 已生成全部 Persona 示範文案');
      return;
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (customGeminiKey.trim()) {
      headers['x-gemini-api-key'] = customGeminiKey.trim();
    }

    const imageForAi = selectedImage.startsWith('/')
      ? await loadImageUrlAsDataUrl(selectedImage)
      : selectedImage;

    const results = await Promise.allSettled(
      personas.map(async (p) => {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            image: imageForAi,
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
    let baseImg = getPersonaImage(personaId);
    if (!baseImg) throw new Error('No image selected');
    if (baseImg.startsWith('/')) {
      baseImg = await loadImageUrlAsDataUrl(baseImg);
    }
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

    if (demoMode) {
      await new Promise((r) => setTimeout(r, 500));
      setPublishedState((prev) => ({ ...prev, [key]: true }));
      setPublishingState((prev) => ({ ...prev, [key]: false }));
      pushToast('success', `[Demo] 模擬發佈至 ${platform.toUpperCase()} 成功！`, 'Demo Mode 不會真正發文到社交平台。');
      return;
    }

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

    if (demoMode) {
      await new Promise((r) => setTimeout(r, 650));
      setPublishedState((prev) => ({
        ...prev,
        [`${personaId}:fb`]: true,
        [`${personaId}:ig`]: true,
        [`${personaId}:threads`]: true,
      }));
      setPublishingAllIds((prev) => ({ ...prev, [personaId]: false }));
      pushToast('success', '[Demo] 模擬全平台發佈完成', 'FB ✓ · IG ✓ · THREADS ✓');
      return;
    }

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
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleDemoMode}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                demoMode
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-lg shadow-amber-500/10'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-indigo-500/60'
              }`}
            >
              <FlaskConical size={13} />
              {demoMode ? 'DEMO MODE ON' : 'Try Demo Mode'}
            </button>
            <div className="text-[11px] text-slate-500 font-medium hidden sm:block">
              {personas.length} 個活躍 Persona
            </div>
          </div>
        </header>

        <div className="relative z-10 flex-1 overflow-y-auto p-6 lg:p-10">
          {demoMode && activeView === 'dashboard' && (
            <div className="max-w-7xl mx-auto mb-6 p-3.5 rounded-2xl border border-amber-500/25 bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-amber-200/90">
                <span className="font-bold text-amber-300">Demo Mode：</span>
                目前使用示範文案同模擬發佈。如有自己嘅免費 Google AI Studio Key，可貼上即時試用真實 AI 生成：
              </p>
              <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-1.5 min-w-[240px]">
                <KeyRound size={13} className="text-slate-500 shrink-0" />
                <input
                  type="password"
                  value={customGeminiKey}
                  onChange={(e) => setCustomGeminiKey(e.target.value)}
                  placeholder="選填：AIza... (僅存於本次頁面)"
                  className="bg-transparent text-xs text-slate-200 placeholder:text-slate-600 outline-none w-full"
                />
              </div>
            </div>
          )}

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
                  onSelectSamplePhoto={handleSelectSamplePhoto}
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
                  isDemoOnly={IS_DEMO_ONLY}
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
