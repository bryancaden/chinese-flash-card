import { WordItem, LanguageType } from "./types";

export const STARTER_WORDS = [
  "金屬", "非金屬", "刺傷", "灼傷", "自然現象",
  "水蒸氣", "積聚", "彩虹", "量度", "濕滑",
  "上端", "霜凍", "燃燒", "防曬霜", "雷暴",
  "阻隔", "降雨", "透氣", "提醒", "宣傳",
  "熱傳導", "收縮", "膨脹", "刻度線", "導熱體",
  "皮膚", "分辨", "攝氏", "華氏", "保溫",
  "摩擦", "塑膠", "木", "廿四味", "菊花茶",
  "發電", "經驗", "飲涼茶", "涼枕", "涼蓆",
  "電力", "鋁箔紙", "太陽", "節約能源", "炎熱",
  "奶茶", "波羅包", "地道美食", "發泡膠", "毛巾",
  "視線平視", "長洲太平清醮", "渣打香港馬拉松"
];

const LOCAL_STORAGE_KEY = "hk_vocabulary_flashcards_react_v1";

export interface SerializedState {
  words: WordItem[];
  streak: number;
  stars: number;
  voiceLanguage: LanguageType;
  reminderEnabled?: boolean;
  reminderTime?: string;
  lastReminderDate?: string;
}

export function saveAppState(state: SerializedState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Local storage not writable, using memory.", e);
  }
}

export function loadAppState(): SerializedState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.words)) {
        return {
          words: parsed.words,
          streak: parsed.streak || 0,
          stars: parsed.stars || 0,
          voiceLanguage: parsed.voiceLanguage || "cantonese",
          reminderEnabled: typeof parsed.reminderEnabled === "boolean" ? parsed.reminderEnabled : false,
          reminderTime: parsed.reminderTime || "20:00",
          lastReminderDate: parsed.lastReminderDate || ""
        };
      }
    }
  } catch (e) {
    console.error("Local storage load failed", e);
  }

  // Fallback initial state
  const initialWords: WordItem[] = STARTER_WORDS.map((w) => {
    let cat = "未分類";
    if (["金屬", "非金屬", "熱傳導", "收縮", "膨脹", "導熱體", "水蒸氣", "積聚"].includes(w)) {
      cat = "常識科";
    } else if (["刺傷", "灼傷", "濕滑", "防曬霜", "雷暴"].includes(w)) {
      cat = "安全與生活";
    } else if (["彩虹", "降雨", "霜凍", "自然現象", "太陽", "炎熱", "上端", "燃燒"].includes(w)) {
      cat = "自然與氣象";
    } else if (["廿四味", "菊花茶", "長洲太平清醮", "飲涼茶", "涼枕", "涼蓆"].includes(w)) {
      cat = "本地文化";
    } else if (["奶茶", "波羅包", "地道美食", "發泡膠", "毛巾"].includes(w)) {
      cat = "香港美食";
    } else if (["提醒", "宣傳", "分辨", "視線平視", "經驗", "渣打香港馬拉松"].includes(w)) {
      cat = "中文科";
    } else if (["量度", "刻度線", "攝氏", "華氏", "保溫"].includes(w)) {
      cat = "測量與科學";
    }
    return {
      word: w,
      status: "new",
      streak: 0,
      stars: 0,
      dateAdded: new Date().toISOString(),
      category: cat
    };
  });

  return {
    words: initialWords,
    streak: 0,
    stars: 0,
    voiceLanguage: "cantonese",
    reminderEnabled: false,
    reminderTime: "20:00",
    lastReminderDate: ""
  };
}

const T2S_MAP: Record<string, string> = {
  // Common Traditional to Simplified characters
  "屬": "属", "傷": "伤", "熱": "热", "導": "导", "體": "体", "氣": "气", "積": "积", "雙": "双", "濕": "湿",
  "燒": "烧", "曬": "晒", "樂": "乐", "響": "响", "聲": "声", "學": "学", "醫": "医", "國": "国", "會": "会",
  "開": "开", "愛": "爱", "寫": "写", "畫": "画", "對": "对", "與": "与", "電": "电", "辦": "办", "鐵": "铁",
  "觀": "观", "實": "实", "驗": "验", "傳": "传", "縮": "缩", "脹": "胀", "線": "线", "膚": "肤", "攝": "摄",
  "華": "华", "溫": "温", "飲": "饮", "涼": "凉", "蓆": "席", "鋁": "铝", "紙": "纸", "陽": "阳", "節": "节",
  "約": "约", "能": "能", "發": "发", "經": "经", "羅": "罗", "膠": "胶", "視": "视", "長": "长", "馬": "马",
  "拉": "拉", "松": "松", "萬": "万", "個": "个", "隻": "只", "書": "书", "鐘": "钟", "幫": "帮", "邊": "边",
  "車": "车", "當": "当", "東": "东", "風": "风", "幾": "几", "廣": "广", "過": "过", "紅": "红", "進": "进",
  "來": "来", "買": "买", "麥": "麦", "門": "门", "鳥": "鸟", "農": "农", "錢": "钱", "輕": "轻", "讓": "让",
  "認": "认", "時": "时", "說": "说", "説": "说", "條": "条", "問": "问", "無": "无", "選": "选", "樣": "样",
  "葉": "叶", "義": "义", "魚": "鱼", "園": "园", "張": "张", "這": "这", "種": "种", "總": "总", "處": "处",
  "專": "专", "業": "业", "點": "点", "難": "难", "極": "极", "麗": "丽", "藥": "药", "頭": "头",
  "習": "习", "讀": "读", "話": "话", "語": "语", "漢": "汉", "課": "课", "聽": "听", "試": "试",
  // Crucial additions to cover natural features, schools, environment and rest of starters:
  "現": "现", "凍": "冻", "綠": "绿", "藍": "蓝", "黃": "黄", "黑": "黑", "白": "白", "錄": "录", "測": "测",
  "級": "级", "練": "练", "結": "结", "興": "兴", "趣": "趣", "計": "计", "劃": "划", "圖": "图", "標": "标",
  "準": "准", "備": "备", "護": "护", "強": "强", "雲": "云", "霧": "雾", "譯": "译", "詞": "词", "則": "则",
  "歷": "历", "紀": "纪", "創": "创", "變": "变", "改": "改", "減": "减", "淨": "净", "髒": "脏", "亂": "乱",
  "優": "优", "惡": "恶", "醜": "丑", "簡": "简", "單": "单", "複": "复", "雜": "杂", "榮": "荣", "貴": "贵",
  "貧": "贫", "窮": "穷", "產": "产", "軍": "军", "職": "职", "務": "务", "責": "责", "將": "将", "領": "领",
  "師": "师", "校": "校", "運": "运", "動": "动", "飛": "飞", "戲": "戏", "劇": "剧", "億": "亿",
  "壓": "压", "應": "应", "報": "报", "蘭": "兰",
  "識": "识", "協": "协", "調": "调", "術": "术", "藝": "艺", "豐": "丰", "數": "数", "濟": "济", "慶": "庆",
  "場": "场", "禮": "礼", "輔": "辅", "績": "绩", "評": "评", "訂": "订", "間": "间", "蟲": "虫", "類": "类",
  "兩": "两", "棲": "栖", "細": "细", "預": "预", "院": "院", "診": "诊", "齒": "齿", "臟": "脏", "腸": "肠",
  "洩": "泄", "覺": "觉", "觸": "触", "乾": "干", "軟": "软", "腦": "脑", "適": "适", "聯": "联", "繫": "系",
  "關": "关", "係": "系", "統": "统", "設": "设", "終": "终", "敗": "败", "機": "机", "訊": "讯", "際": "际",
  "區": "区", "筆": "笔", "圓": "圆", "歲": "岁", "齡": "龄", "網": "网", "絡": "络", "環": "环", "衛": "卫"
};

function toSimplified(text: string): string {
  return text.split("").map(char => T2S_MAP[char] || char).join("");
}

// In-memory client-side audio cache for zero-latency playback and iOS Safari compatibility
const clientAudioCache = new Map<string, string>();
let currentAudioElement: HTMLAudioElement | null = null;

// Prefetch audio in background so clicks are instant and bypass iOS async audio restrictions
export async function prefetchTTS(word: string, lang: LanguageType) {
  if (!word || typeof window === "undefined") return;
  const cacheKey = `${lang}:${word.trim()}`;
  if (clientAudioCache.has(cacheKey)) return;

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word: word.trim(), lang }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.audio) {
        clientAudioCache.set(cacheKey, data.audio);
      }
    }
  } catch {
    // Silently ignore prefetch network errors
  }
}

function speakWithWebSpeech(word: string, lang: LanguageType): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  // Cancel active/queued speech to prevent overlapping sounds
  window.speechSynthesis.cancel();

  // Traditional Chinese characters can trigger fallback behavior in iOS Safari and macOS Safari
  // where the browser routes speech playback to the Cantonese (zh-HK) speech synthesis engine.
  // Converting text to Simplified Chinese representation guarantees the browser routes the utterance
  // cleanly into correct standard Mandarin/Putonghua pronunciation (zh-CN) on standard systems.
  const textToSpeak = lang === "putonghua" ? toSimplified(word) : word;
  const utterance = new SpeechSynthesisUtterance(textToSpeak);

  // Default target language codes (using standard BCP-47 identifiers)
  let targetLang = lang === "cantonese" ? "zh-HK" : "zh-CN";
  utterance.lang = targetLang;

  const voices = window.speechSynthesis.getVoices();
  let selectedVoice: SpeechSynthesisVoice | null = null;

  // Helper matching rule to cleanly identify if a voice is Cantonese
  const isCantoneseVoice = (v: SpeechSynthesisVoice) => {
    const l = (v.lang || "").toLowerCase().replace(/_/g, "-");
    const n = (v.name || "").toLowerCase();
    const u = (v.voiceURI || "").toLowerCase();
    return (
      l.includes("hk") ||
      l.includes("yue") ||
      l.includes("zh-yue") ||
      n.includes("cantonese") ||
      n.includes("hong kong") ||
      n.includes("hongkong") ||
      n.includes("hk") ||
      n.includes("sinji") ||
      n.includes("sin-ji") ||
      n.includes("粵") ||
      n.includes("粤") ||
      n.includes("廣東") ||
      n.includes("广东") ||
      n.includes("yuet") ||
      u.includes("zh-hk") ||
      u.includes("sin-ji")
    );
  };

  // Helper matching rule to cleanly identify if a voice is Mandarin/Putonghua
  const isMandarinVoice = (v: SpeechSynthesisVoice) => {
    const l = (v.lang || "").toLowerCase().replace(/_/g, "-");
    const n = (v.name || "").toLowerCase();

    // Explicitly must NOT be a Cantonese voice to prevent cross-talk
    if (isCantoneseVoice(v)) {
      return false;
    }

    return (
      l.startsWith("zh-cn") ||
      l.startsWith("zh-tw") ||
      l.startsWith("zh-sg") ||
      l.startsWith("zh-cmn") ||
      l.startsWith("zh-hans") ||
      l.startsWith("zh-hant") ||
      l.startsWith("cmn") ||
      n.includes("tingting") ||
      n.includes("ting-ting") ||
      n.includes("li-mu") ||
      n.includes("yu-shu") ||
      n.includes("mei-jia") ||
      n.includes("meijia") ||
      n.includes("yating") ||
      n.includes("huihui") ||
      n.includes("yaoyao") ||
      n.includes("kangkang") ||
      n.includes("xiaoxiao") ||
      n.includes("yunxi") ||
      n.includes("mandarin") ||
      n.includes("putonghua") ||
      n.includes("taiwan") ||
      n.includes("china") ||
      n.includes("mainland") ||
      n.includes("普通話") ||
      n.includes("普通话") ||
      n.includes("國語") ||
      n.includes("国语") ||
      (l.startsWith("zh") && !l.includes("hk") && !l.includes("yue"))
    );
  };

  if (lang === "cantonese") {
    selectedVoice = voices.find((v) => {
      const l = (v.lang || "").toLowerCase();
      return isCantoneseVoice(v) && (l.includes("hk") || l.includes("cantonese"));
    }) || voices.find(isCantoneseVoice) || null;
  } else {
    // Putonghua / Mandarin voice matching
    // 1. High priority: Mainland Mandarin voices (zh-CN / zh-Hans / Ting-Ting / etc.)
    selectedVoice = voices.find((v) => {
      const l = (v.lang || "").toLowerCase();
      const n = (v.name || "").toLowerCase();
      return isMandarinVoice(v) && (l.includes("cn") || l.includes("hans") || n.includes("ting") || n.includes("putonghua"));
    }) ||
    // 2. Secondary priority: Taiwan / standard Mandarin voices
    voices.find((v) => {
      const l = (v.lang || "").toLowerCase();
      return isMandarinVoice(v) && (l.includes("tw") || l.includes("hant"));
    }) ||
    // 3. Fallback to any recognized Mandarin voice
    voices.find(isMandarinVoice) || null;
  }

  if (selectedVoice) {
    let voiceLang = selectedVoice.lang;
    const lowerL = voiceLang.toLowerCase();
    if (lowerL === "zh" || lowerL === "zh-chs" || lowerL === "zh-cht" || lowerL === "zh-hans" || lowerL === "zh-hant") {
      voiceLang = lang === "cantonese" ? "zh-HK" : "zh-CN";
    }

    utterance.lang = voiceLang;
    utterance.voice = selectedVoice;
  } else {
    utterance.lang = lang === "cantonese" ? "zh-HK" : "zh-CN";
  }

  utterance.rate = 0.82;
  utterance.pitch = 1.0;

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    console.warn("SpeechSynthesis error:", e);
    return false;
  }
}

export function speakWord(word: string, lang: LanguageType) {
  if (!word || typeof window === "undefined") return false;

  const trimmed = word.trim();
  const cacheKey = `${lang}:${trimmed}`;

  // Stop any active speech or audio
  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
      currentAudioElement.currentTime = 0;
    } catch {}
    currentAudioElement = null;
  }
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }

  // 1. If audio is in memory cache, play instantly (guarantees 100% accurate Mandarin on iPhone iOS)
  if (clientAudioCache.has(cacheKey)) {
    const dataUrl = clientAudioCache.get(cacheKey)!;
    const audio = new Audio(dataUrl);
    currentAudioElement = audio;
    audio.play().catch((err) => {
      console.warn("Cached audio playback failed, falling back to Web Speech:", err);
      speakWithWebSpeech(trimmed, lang);
    });
    return true;
  }

  // 2. If online and not cached, request studio audio via /api/tts
  fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word: trimmed, lang }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data && data.audio) {
        clientAudioCache.set(cacheKey, data.audio);
        const audio = new Audio(data.audio);
        currentAudioElement = audio;
        audio.play().catch(() => {
          speakWithWebSpeech(trimmed, lang);
        });
      } else {
        // Fallback to Web Speech API if server returned fallback
        speakWithWebSpeech(trimmed, lang);
      }
    })
    .catch((err) => {
      console.warn("TTS API fetch error, falling back to Web Speech:", err);
      speakWithWebSpeech(trimmed, lang);
    });

  // For instant user feedback, trigger client web speech if browser has an authentic matching voice
  const voices = "speechSynthesis" in window ? window.speechSynthesis.getVoices() : [];
  const hasDedicatedMandarinVoice = voices.some((v) => {
    const l = (v.lang || "").toLowerCase();
    const n = (v.name || "").toLowerCase();
    return (l.includes("cn") || l.includes("tw") || n.includes("ting") || n.includes("mandarin")) && !l.includes("hk") && !n.includes("sin-ji");
  });

  // If on a browser with genuine Mandarin voice installed (or for Cantonese), play WebSpeech immediately while API caches
  if (lang === "cantonese" || hasDedicatedMandarinVoice) {
    speakWithWebSpeech(trimmed, lang);
  }

  return true;
}

// Pre-warm SpeechSynthesis voices immediately on module loading
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.getVoices();
  
  // Try to speak a 1-millisecond silent utterance on first user interaction to force-unlock/initialize iOS SpeechSynthesis
  const initSpeechOnInteraction = () => {
    try {
      const silent = new SpeechSynthesisUtterance(" ");
      silent.volume = 0;
      window.speechSynthesis.speak(silent);
    } catch (e) {
      console.warn("Silent speech prewarm failed", e);
    }
    // Remove listeners once activated
    window.removeEventListener("click", initSpeechOnInteraction);
    window.removeEventListener("touchstart", initSpeechOnInteraction);
  };
  
  window.addEventListener("click", initSpeechOnInteraction, { once: true });
  window.addEventListener("touchstart", initSpeechOnInteraction, { once: true });

  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  isUnlocked: boolean;
  emoji: string;
}

export function checkAchievements(words: WordItem[], streak: number, stars: number): Achievement[] {
  const n = words.length;
  const known = words.filter((w) => w.status === "known").length;

  return [
    {
      id: "vocab_10",
      title: "初試啼聲",
      description: "詞庫長度達到 10 個詞語",
      isUnlocked: n >= 10,
      emoji: "🌱"
    },
    {
      id: "vocab_50",
      title: "詞學淵博",
      description: "詞庫長度達到 50 個詞語",
      isUnlocked: n >= 50,
      emoji: "📕"
    },
    {
      id: "known_5",
      title: "學有所成",
      description: "標記已識的詞語達到 5 個",
      isUnlocked: known >= 5,
      emoji: "⭐"
    },
    {
      id: "known_25",
      title: "出口成章",
      description: "標記已識的詞語達到 25 個",
      isUnlocked: known >= 25,
      emoji: "👑"
    },
    {
      id: "streak_5",
      title: "勢不可擋",
      description: "創下連續答對/已識 5 個詞語的紀錄",
      isUnlocked: streak >= 5,
      emoji: "🔥"
    },
    {
      id: "stars_30",
      title: "滿天繁星",
      description: "學習總共獲得超過 30 顆星",
      isUnlocked: stars >= 30,
      emoji: "✨"
    }
  ];
}
