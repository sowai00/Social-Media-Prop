'use client';

import React, { useState } from 'react';
import { Camera, CheckCircle2, ExternalLink, Info, Loader2, MessageCircle, Search, ShieldCheck } from 'lucide-react';

interface InspectResult {
  success?: boolean;
  error?: string;
  fb_page_id?: string;
  threads_id?: string;
  permissions?: string[];
  pages_found?: Array<{
    id: string;
    name: string;
    instagram_business_account?: { id: string };
  }>;
}

interface PlatformsViewProps {
  isDemoOnly?: boolean;
  onConnectMeta: () => void;
  onConnectThreads: () => void;
}

export function PlatformsView({ isDemoOnly, onConnectMeta, onConnectThreads }: PlatformsViewProps) {
  const [inspecting, setInspecting] = useState(false);
  const [inspectData, setInspectData] = useState<InspectResult | null>(null);

  const handleInspect = async () => {
    setInspecting(true);
    try {
      const res = await fetch('/api/auth/meta/inspect');
      const data = (await res.json()) as InspectResult;
      setInspectData(data);
    } catch {
      setInspectData({ success: false, error: '無法連線至 /api/auth/meta/inspect' });
    } finally {
      setInspecting(false);
    }
  };

  const igId = inspectData?.pages_found?.[0]?.instagram_business_account?.id;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-28">
      {isDemoOnly && (
        <div className="p-5 rounded-3xl border border-amber-500/30 bg-amber-950/25 text-amber-100 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">目前為公開展示模式 (Public Demo Showcase)</p>
              <p className="text-amber-200/80 mt-0.5 leading-relaxed">
                為保護帳號安全，公開示範網站已停用真實 OAuth 連結同發文。你可以免費一鍵部署自己嘅專屬版本，並填入自己嘅 Meta / Gemini Key。
              </p>
            </div>
          </div>
          <a
            href="https://vercel.com/new/clone?repository-url=https://github.com/sowai00/Social-Media-Prop"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl flex items-center gap-1.5 transition-colors"
          >
            免費部署專屬版 <ExternalLink size={13} />
          </a>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
            Platform Connections
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            連結 Meta (Facebook Page + Instagram Business) 與 Threads 帳號，並即時檢查 Token 權限。
          </p>
        </div>

        <button
          type="button"
          onClick={handleInspect}
          disabled={inspecting}
          className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-2xl text-xs font-bold text-slate-200 flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {inspecting ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
          探測目前 Token 權限
        </button>
      </div>

      {inspectData && (
        <div
          className={`p-6 rounded-3xl border text-xs space-y-3 ${
            inspectData.success
              ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-100'
              : 'bg-rose-950/30 border-rose-500/30 text-rose-100'
          }`}
        >
          {inspectData.success ? (
            <>
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldCheck size={18} className="text-emerald-400" />
                Meta Token 探測成功
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase">FB Page ID</p>
                  <p className="font-mono font-bold mt-0.5">{inspectData.fb_page_id || '未找到'}</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase">IG Business ID</p>
                  <p className="font-mono font-bold mt-0.5">{igId || '未找到'}</p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase">Threads ID</p>
                  <p className="font-mono font-bold mt-0.5">{inspectData.threads_id || '未找到'}</p>
                </div>
              </div>
              {inspectData.permissions && inspectData.permissions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {inspectData.permissions.map((perm) => (
                    <span
                      key={perm}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono"
                    >
                      <CheckCircle2 size={10} /> {perm}
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="font-bold">探測失敗: {inspectData.error}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-8 bg-slate-900/50 border border-slate-800/80 rounded-3xl flex flex-col items-center gap-6 text-center hover:border-pink-500/40 transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-600 to-orange-500 flex items-center justify-center text-white shadow-xl">
            <Camera size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-white">Meta (IG + Facebook Page)</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              授權 Instagram Business 及 Facebook 專頁發文權限，獲取 60 日長期 Token。
            </p>
          </div>
          <button
            type="button"
            disabled={isDemoOnly}
            onClick={onConnectMeta}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isDemoOnly ? '公開展示模式已停用' : '立即連結 Meta 平台'}
          </button>
        </div>

        <div className="p-8 bg-slate-900/50 border border-slate-800/80 rounded-3xl flex flex-col items-center gap-6 text-center hover:border-indigo-500/40 transition-colors">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-white shadow-xl">
            <MessageCircle size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black text-white">Threads API</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              授權 Threads 帳號發文權限，獲取 60 日長期 Threads Access Token。
            </p>
          </div>
          <button
            type="button"
            disabled={isDemoOnly}
            onClick={onConnectThreads}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isDemoOnly ? '公開展示模式已停用' : '立即連結 Threads'}
          </button>
        </div>
      </div>
    </div>
  );
}
