import type { Persona } from '@/types/social';

export interface DemoSamplePhoto {
  id: string;
  label: string;
  path: string;
}

export const DEMO_SAMPLE_PHOTOS: DemoSamplePhoto[] = [
  { id: 'cafe', label: '☕️ 港式 Cafe 蛋撻', path: '/demo/hk-cafe.jpg' },
  { id: 'street', label: '🚊 香港日落街景', path: '/demo/hk-street.jpg' },
];

export async function loadImageUrlAsDataUrl(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load sample photo');
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read sample photo'));
    reader.readAsDataURL(blob);
  });
}

export function getDemoCaption(persona: Persona): string {
  if (persona.lang === 'en-US') {
    return `Golden hour coffee & slow vibes in Hong Kong ✨ Sometimes the best moments are the quiet ones before sunset.\n\n#DemoMode #CoffeeTime #HongKong #${persona.name.replace(/\s+/g, '')}`;
  }
  if (persona.lang === 'ja-JP') {
    return `香港の夕暮れカフェタイム ☕️✨ ゆっくり流れる時間と温かい一杯に癒される。\n\n#DemoMode #香港カフェ #日常記録`;
  }
  if (persona.id === 'food' || persona.label.includes('美食')) {
    return `放工梗係要搵間高質 Cafe Chill 下！☕️✨\n呢杯冰 Latte 拉花靚到唔捨得飲，配埋酥脆出爐嘅港式蛋撻真係一秒治癒哂成日嘅疲勞～打卡一流！📸\n\n#香港美食 #Cafe打卡 #港式蛋撻 #DemoMode`;
  }
  if (persona.id === 'memory' || persona.label.includes('感性')) {
    return `城市再忙，都要留返半個鐘俾自己。\n望住陽光灑落木枱，飲啖咖啡食件蛋撻，突然覺得今日嘅辛苦都值得。\n記低呢一刻嘅平靜。🌅\n\n#日常碎片 #香港生活 #生活感 #DemoMode`;
  }
  return `日落前嘅二十分鐘，光影啱啱好。\n一杯咖啡，一段靜音模式。🎧✨\n\n#VibeCheck #HKPhotography #DemoMode`;
}
