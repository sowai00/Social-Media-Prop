import type { Persona } from '@/types/social';

export function createDemoImageDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="45%" stop-color="#be185d"/>
      <stop offset="80%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#facc15"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="1080" fill="url(#bg)"/>
  <circle cx="260" cy="300" r="160" fill="rgba(255,255,255,0.12)"/>
  <circle cx="800" cy="260" r="110" fill="rgba(253,224,71,0.18)"/>
  <circle cx="720" cy="760" r="200" fill="rgba(244,114,182,0.15)"/>
  <rect x="0" y="740" width="1080" height="340" fill="rgba(15,23,42,0.35)"/>
  <text x="540" y="500" text-anchor="middle" fill="#ffffff" font-family="system-ui, sans-serif" font-size="60" font-weight="bold">香港日落咖啡時光</text>
  <text x="540" y="570" text-anchor="middle" fill="rgba(255,255,255,0.85)" font-family="system-ui, sans-serif" font-size="30" font-weight="500">Demo Sample Photo · Social Media Prop</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getDemoCaption(persona: Persona): string {
  if (persona.lang === 'en-US') {
    return `Golden hour coffee & slow vibes in the city ✨ Sometimes the best moments are the quiet ones before sunset.\n\n#DemoMode #CoffeeTime #CityVibes #${persona.name.replace(/\s+/g, '')}`;
  }
  if (persona.lang === 'ja-JP') {
    return `夕暮れ時のカフェタイム ☕️✨ ゆっくり流れる時間と温かい一杯に癒される。\n\n#DemoMode #カフェ巡り #日常記録`;
  }
  if (persona.id === 'food' || persona.label.includes('美食')) {
    return `放工梗係要搵間高質 Cafe Chill 下！☕️✨\n呢杯手沖咖啡香氣十足，配埋日落窗景真係一秒治癒哂成日嘅疲勞～打卡一流！📸\n\n#香港美食 #Cafe打卡 #放工好去處 #DemoMode`;
  }
  if (persona.id === 'memory' || persona.label.includes('感性')) {
    return `城市再忙，都要留返半個鐘俾自己。\n望住天色慢慢由藍變橙，突然覺得今日嘅辛苦都值得。\n記低呢一刻嘅平靜。🌅\n\n#日常碎片 #香港生活 #生活感 #DemoMode`;
  }
  return `日落前嘅二十分鐘，光影啱啱好。\n一杯咖啡，一段靜音模式。🎧✨\n\n#VibeCheck #HKPhotography #DemoMode`;
}
