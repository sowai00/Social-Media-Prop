export type ViewTab = 'dashboard' | 'settings' | 'platforms';
export type PreviewPlatform = 'ig' | 'threads' | 'fb';
export type AspectPreset = 'original' | '1:1' | '4:5';
export type PhotoFilterId = 'original' | 'warm-food' | 'film-grain' | 'moody' | 'bw';

export interface PhotoFilterPreset {
  id: PhotoFilterId;
  label: string;
  cssFilter: string;
}

export const PHOTO_FILTERS: PhotoFilterPreset[] = [
  { id: 'original', label: '原色', cssFilter: 'none' },
  { id: 'warm-food', label: '美食暖調', cssFilter: 'saturate(1.28) contrast(1.06) brightness(1.04) sepia(0.12)' },
  { id: 'film-grain', label: '菲林回憶', cssFilter: 'contrast(1.08) brightness(0.98) sepia(0.22) saturate(0.92)' },
  { id: 'moody', label: '文青氛圍', cssFilter: 'contrast(1.14) brightness(0.93) saturate(0.82) hue-rotate(-4deg)' },
  { id: 'bw', label: '黑白質感', cssFilter: 'grayscale(1) contrast(1.18) brightness(1.02)' },
];

export interface Persona {
  id: string;
  name: string;
  icon: string;
  color: string;
  label: string;
  lang: string;
  prompt: string;
  defaultFilter?: PhotoFilterId;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
}

export const INITIAL_PERSONAS: Persona[] = [
  {
    id: 'food',
    name: 'Foodie Leo',
    icon: 'Utensils',
    color: 'from-orange-500 to-red-600',
    label: '美食',
    lang: 'zh-HK',
    defaultFilter: 'warm-food',
    prompt: '以地道香港美食 Blogger 風格撰寫廣東話貼文，突出食物賣相、口感同打卡氛圍，加入適量大熱 Hashtag。',
  },
  {
    id: 'memory',
    name: 'Leo Memory',
    icon: 'Heart',
    color: 'from-pink-500 to-rose-600',
    label: '感性',
    lang: 'zh-HK',
    defaultFilter: 'film-grain',
    prompt: '以溫暖感性嘅生活日記風格撰寫廣東話貼文，記錄當下回憶同心情，語氣真摯自然。',
  },
  {
    id: 'vibe',
    name: 'Vibe Master',
    icon: 'CloudSun',
    color: 'from-indigo-500 to-purple-600',
    label: '氛圍',
    lang: 'zh-HK',
    defaultFilter: 'moody',
    prompt: '以簡約文青氛圍感風格撰寫廣東話貼文，句子簡短有詩意，適合配搭日常攝影或街拍。',
  },
];

export const PERSONA_COLORS = [
  { label: 'Sunset', value: 'from-orange-500 to-red-600' },
  { label: 'Rose', value: 'from-pink-500 to-rose-600' },
  { label: 'Indigo', value: 'from-indigo-500 to-purple-600' },
  { label: 'Emerald', value: 'from-emerald-500 to-teal-600' },
  { label: 'Sky', value: 'from-sky-500 to-blue-600' },
  { label: 'Amber', value: 'from-amber-500 to-orange-600' },
];
