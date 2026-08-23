import React, { useState, useEffect } from "react";
import { 
  Plus, Search, RefreshCw, Trash2, Library, Sparkles, BookOpen, 
  Camera, Flame, Star, Award, CheckSquare, Square, Check, X, AlertCircle, Languages, LayoutGrid, Zap,
  Settings, Bell, BellRing, Clock
} from "lucide-react";
import { WordItem, LanguageType, ChallengeMode, DeckOrder, CardStatus, ActiveView } from "./types";
import { loadAppState, saveAppState, speakWord, checkAchievements } from "./utils";
import { Navbar } from "./components/Navbar";
import { ImagePreprocessor } from "./components/ImagePreprocessor";
import { FlashcardContainer } from "./components/FlashcardContainer";
import { LegoMinifigure, LegoRankType } from "./components/LegoMinifigure";

interface LegoRankItem {
  type: LegoRankType;
  name: string;
  requiredPercent: number;
  rangeText: string;
  description: string;
  quote: string;
  bgGradient: string;
  borderColor: string;
  textColor: string;
}

const LEGO_RANKS: LegoRankItem[] = [
  {
    type: "recruit",
    name: "樂高訓練兵 (LEGO Recruit)",
    requiredPercent: 0,
    rangeText: "0 - 15%",
    description: "剛加入繁體常考字詞營的新手，對中文充滿好奇，正努力鍛煉記憶！",
    quote: "「認字第一步，今天我也要繼續拼積木！」",
    bgGradient: "from-blue-50/50 to-sky-50/30",
    borderColor: "border-blue-200/50",
    textColor: "text-blue-700",
  },
  {
    type: "soldier",
    name: "樂高突擊士兵 (LEGO Soldier)",
    requiredPercent: 16,
    rangeText: "16 - 30%",
    description: "手握小水槍、身穿迷彩服，已精熟 16% - 30% 的常考詞語，能應對初級語音辨析！",
    quote: "「報告長官！我已確實掌握筆腹走向，隨時可以背誦！」",
    bgGradient: "from-emerald-50/40 to-teal-50/20",
    borderColor: "border-emerald-250",
    textColor: "text-emerald-700",
  },
  {
    type: "commander",
    name: "樂高前線營長 (LEGO Battalion Commander)",
    requiredPercent: 31,
    rangeText: "31 - 50%",
    description: "指揮前線營隊的俊俏長官，精熟 31% - 50% 的核心詞語，完美校對常考字體結構！",
    quote: "「營隊精兵，有我無敵！聽我口令：起筆、頓筆，一氣呵成！」",
    bgGradient: "from-indigo-50/40 to-blue-50/20",
    borderColor: "border-indigo-250",
    textColor: "text-indigo-700",
  },
  {
    type: "regiment",
    name: "樂高鋼鐵團長 (LEGO Regiment Commander)",
    requiredPercent: 51,
    rangeText: "51 - 65%",
    description: "戴著碳鋼護目鏡與防撞戰術頭盔，精熟 51% - 65% 的高頻詞語，帶領全團精確默讀！",
    quote: "「精熟率才是真正的武力！鋼鐵意志，拼出精采人生！」",
    bgGradient: "from-slate-50 to-indigo-50/10",
    borderColor: "border-slate-300",
    textColor: "text-slate-800",
  },
  {
    type: "corps",
    name: "樂高皇家軍長 (LEGO Corps Commander)",
    requiredPercent: 66,
    rangeText: "66 - 85%",
    description: "身穿雄獅亮銀胸甲與緋紅飄羽頭盔，精熟 66% - 85% 的高難字詞，統率百萬雄師！",
    quote: "「兵不厭詐，更不容錯一筆劃！皇家三軍聽令，目標常考字形，衝鋒！」",
    bgGradient: "from-purple-50/50 to-fuchsia-50/20",
    borderColor: "border-purple-250",
    textColor: "text-purple-700",
  },
  {
    type: "emperor",
    name: "樂高九五至尊皇上 (LEGO Emperor 👑)",
    requiredPercent: 86,
    rangeText: "86 - 100%",
    description: "生字之尊、萬民敬仰！精熟 86% - 100% 的常考極限字詞。身著九爪金龍龍袍，號令天下，唯我至尊！",
    quote: "「筆劃工整，字正腔圓！朕代天行道，封諸位為認字狀元！」",
    bgGradient: "from-amber-50 to-yellow-50/30",
    borderColor: "border-amber-300",
    textColor: "text-amber-700",
  }
];

export default function App() {
  // Load hydrated state on initialization
  const [state, setState] = useState(() => loadAppState());
  const { words, streak, stars, voiceLanguage, reminderEnabled = false, reminderTime = "20:00", lastReminderDate = "" } = state;

  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );

  // Navigation and Filtering States
  const [activeView, setActiveView] = useState<ActiveView>("home");
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [studyFilter, setStudyFilter] = useState<CardStatus | "all">("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [deckOrder, setDeckOrder] = useState<DeckOrder>("original");
  const [challengeMode, setChallengeMode] = useState<ChallengeMode>("mixed");

  // Vocabulary list filter
  const [listFilter, setListFilter] = useState<CardStatus | "all">("all");
  const [listSearch, setListSearch] = useState<string>("");
  const [listCategoryFilter, setListCategoryFilter] = useState<string>("all");

  // Categorization States
  const [studyCategoryFilter, setStudyCategoryFilter] = useState<string>("all");
  const [categorySortType, setCategorySortType] = useState<"count" | "alphabetical">("alphabetical");
  const [enabledStudyWords, setEnabledStudyWords] = useState<Record<string, boolean>>({});
  const [editingCategoryWord, setEditingCategoryWord] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState<string>("");

  // Fast assignment categories on adding manually or bulk form
  const [addSelectedCategory, setAddSelectedCategory] = useState<string>("未分類");
  const [customAddCategory, setCustomAddCategory] = useState<string>("");
  const [showCustomAddCategoryInput, setShowCustomAddCategoryInput] = useState<boolean>(false);

  // Input states
  const [manualWord, setManualWord] = useState<string>("");
  const [bulkInput, setBulkInput] = useState<string>("");

  // Floating Confetti Effects State
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  // OCR/Camera States
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState<boolean>(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrCandidates, setOcrCandidates] = useState<string[]>([]);
  const [selectedCandidates, setSelectedCandidates] = useState<Record<string, boolean>>({});

  // Dynamic Suggestion lists (5 random new/review words)
  const [suggestedWords, setSuggestedWords] = useState<string[]>([]);

  // Local storage sync
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Load daily suggestions
  useEffect(() => {
    refreshSuggestions();
  }, [words]);

  const refreshSuggestions = () => {
    const incompletePool = words.filter((w) => w.status !== "known");
    // Pseudo shuffle
    const shuffled = [...incompletePool].sort(() => 0.5 - Math.random());
    setSuggestedWords(shuffled.slice(0, 5).map((w) => w.word));
  };

  // Helper Toast Alerts
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((c) => (c === msg ? null : c));
    }, 2200);
  };

  // Notification Helper Functions
  const triggerNotification = (title: string, body: string) => {
    triggerToast(`🔔 ${title}: ${body}`);

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, {
          body,
          icon: "/favicon.ico"
        });
      } catch (e) {
        console.warn("Browser notification creation failed:", e);
      }
    }
  };

  // Daily Reminder Interval Check
  useEffect(() => {
    if (!reminderEnabled) return;

    const checkAndTriggerReminder = () => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, "0");
      const currentMinutes = String(now.getMinutes()).padStart(2, "0");
      const currentTimeStr = `${currentHours}:${currentMinutes}`;
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      if (currentTimeStr === reminderTime && lastReminderDate !== todayStr) {
        triggerNotification("🎒 每日詞語複習提醒", "記得今天的詞語溫習喔！點擊開始練習卡片吧！");
        setState((prev) => ({
          ...prev,
          lastReminderDate: todayStr
        }));
      }
    };

    const intervalId = setInterval(checkAndTriggerReminder, 25000);
    checkAndTriggerReminder();

    return () => clearInterval(intervalId);
  }, [reminderEnabled, reminderTime, lastReminderDate]);

  const handleToggleReminder = async (enable: boolean) => {
    if (enable) {
      if (typeof window !== "undefined" && "Notification" in window) {
        let perm = Notification.permission;
        if (perm === "default") {
          perm = await Notification.requestPermission();
          setNotificationPermission(perm);
        }
        if (perm === "granted") {
          setState((prev) => ({
            ...prev,
            reminderEnabled: true
          }));
          triggerToast(`⏰ 已開啟每日複習提醒（設定時間：${reminderTime}）`);
        } else {
          // Fallback to in-app notification
          setState((prev) => ({
            ...prev,
            reminderEnabled: true
          }));
          triggerToast(`⏰ 已開啟每日複習提醒（設定時間：${reminderTime}）`);
        }
      } else {
        setState((prev) => ({
          ...prev,
          reminderEnabled: true
        }));
        triggerToast(`⏰ 已開啟每日複習提醒（設定時間：${reminderTime}）`);
      }
    } else {
      setState((prev) => ({
        ...prev,
        reminderEnabled: false
      }));
      triggerToast("🔕 已關閉每日複習提醒");
    }
  };

  const handleReminderTimeChange = (newTime: string) => {
    if (!newTime) return;
    setState((prev) => ({
      ...prev,
      reminderTime: newTime
    }));
    if (reminderEnabled) {
      triggerToast(`⏰ 提醒時間已修改為：${newTime}`);
    }
  };

  const handleTestNotification = () => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission().then((perm) => {
        setNotificationPermission(perm);
        triggerNotification("🎒 每日詞語複習提醒（測試）", "這是一條測試通知！每日將在此時間提示學習。");
      });
    } else {
      triggerNotification("🎒 每日詞語複習提醒（測試）", "這是一條測試通知！每日將在此時間提示學習。");
    }
  };

  // Helper trigger star bursts
  const triggerStarburst = () => {
    const colors = ["#5B6CFF", "#3EC3F0", "#22B573", "#FF9F43", "#FF5C75"];
    const newSparkles = Array.from({ length: 14 }).map((_, i) => ({
      id: Date.now() + i,
      x: window.innerWidth / 2 + (Math.random() * 80 - 40),
      y: window.innerHeight * 0.45 + (Math.random() * 60 - 30),
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setSparkles(newSparkles);
    setTimeout(() => {
      setSparkles([]);
    }, 1000);
  };

  // Toggle Vocal language (speech switch for putonghua & Cantonese Voice)
  const toggleVoiceLanguage = () => {
    const target: LanguageType = voiceLanguage === "cantonese" ? "putonghua" : "cantonese";
    setState((prev) => ({
      ...prev,
      voiceLanguage: target
    }));
    triggerToast(`🔊 語音切換為：${target === "cantonese" ? "廣東話 (Cantonese)" : "普通話 (Putonghua / Mandarin)"}`);
  };

  // Word Operations (Manual Add & Bulk add with splitters)
  const performAddWord = (rawWords: string, cat?: string): { addedCount: number; duplicateCount: number } => {
    // Split by common separators (spaces, commas, tabs, punctuation, Chinese symbols)
    const tokens = rawWords
      .split(/[、,，;；：:\s\n\r\t/\\|]+/g)
      .map((w) => w.replace(/[^\u3400-\u9FFF]/g, "").trim()) // keep only CJK characters
      .filter((w) => w.length >= 2 && w.length <= 15); // length filter

    if (tokens.length === 0) {
      return { addedCount: 0, duplicateCount: 0 };
    }

    let addedCount = 0;
    let duplicateCount = 0;

    const currentWordSet = new Set(words.map((w) => w.word));
    const newWordItems: WordItem[] = [];

    const finalCat = (cat || "未分類").trim() || "未分類";

    tokens.forEach((word) => {
      if (currentWordSet.has(word)) {
        duplicateCount++;
      } else {
        currentWordSet.add(word);
        newWordItems.push({
          word,
          status: "new",
          streak: 0,
          stars: 0,
          dateAdded: new Date().toISOString(),
          category: finalCat
        });
        addedCount++;
      }
    });

    if (newWordItems.length > 0) {
      setState((prev) => ({
        ...prev,
        words: [...prev.words, ...newWordItems]
      }));
    }

    return { addedCount, duplicateCount };
  };

  const handleManualAdd = () => {
    if (!manualWord.trim()) return;
    const catToUse = showCustomAddCategoryInput ? customAddCategory : addSelectedCategory;
    const { addedCount, duplicateCount } = performAddWord(manualWord, catToUse || "未分類");
    if (addedCount > 0) {
      triggerToast(`✅ 已將詞語「${manualWord.trim()}」加入分類「${catToUse || "未分類"}」`);
      setManualWord("");
      setCustomAddCategory("");
      setShowCustomAddCategoryInput(false);
    } else if (duplicateCount > 0) {
      triggerToast("⚠️ 詞語已存在於名單中");
    } else {
      triggerToast("❌ 無效輸入（長度需達 2 個中文字）");
    }
  };

  const handleBulkAdd = () => {
    if (!bulkInput.trim()) {
      triggerToast("⚠️ 請輸入詞語");
      return;
    }
    const catToUse = showCustomAddCategoryInput ? customAddCategory : addSelectedCategory;
    const { addedCount, duplicateCount } = performAddWord(bulkInput, catToUse || "未分類");
    if (addedCount > 0) {
      triggerToast(`🎉 成功拆分並匯入 ${addedCount} 個新詞語到「${catToUse || "未分類"}」分類！`);
      setBulkInput("");
      setCustomAddCategory("");
      setShowCustomAddCategoryInput(false);
      
      // Select the first added word to focus study
      const parsedTokens = bulkInput.split(/[、,，;；：:\s\n\r\t/\\|]+/g).map(t => t.replace(/[^\u3400-\u9FFF]/g, "").trim()).filter(t => t.length >= 2);
      if (parsedTokens.length > 0) {
        const lastAdded = parsedTokens[parsedTokens.length - 1];
        setStudyFilter("all");
        setSearchTerm("");
        const fullList = [...words];
        // Guess where it landed
        const index = fullList.findIndex(w => w.word === lastAdded);
        if (index >= 0) {
          setCardIndex(index);
        }
      }
    } else if (duplicateCount > 0) {
      triggerToast("⚠️ 詞語重疊或已存在於名單中");
    } else {
      triggerToast("❌ 辨析不到有效的中文字詞（最少2字）");
    }
  };

  const handleDeleteWord = (word: string) => {
    const confirmDelete = window.confirm(`🗑️ 確定要從清單中永久删除「${word}」嗎？`);
    if (!confirmDelete) return;

    setState((prev) => ({
      ...prev,
      words: prev.words.filter((w) => w.word !== word)
    }));
    triggerToast(`🗑️ 已刪除詞語：${word}`);

    // Adjust card selection index if index goes out of range
    if (cardIndex >= words.length - 1) {
      setCardIndex(Math.max(0, words.length - 2));
    }
  };

  const handleToggleFlashWord = (word: string) => {
    setState((prev) => {
      const updatedWords = prev.words.map((w) => {
        if (w.word === word) {
          return {
            ...w,
            selectedForFlash: !w.selectedForFlash
          };
        }
        return w;
      });
      return {
        ...prev,
        words: updatedWords
      };
    });
  };

  const handleSelectAllFlash = (select: boolean, category?: string) => {
    setState((prev) => {
      const updatedWords = prev.words.map((w) => {
        if (category && category !== "all") {
          const itemCat = w.category || "未分類";
          if (itemCat !== category) {
            return w;
          }
        }
        return {
          ...w,
          selectedForFlash: select
        };
      });
      return {
        ...prev,
        words: updatedWords
      };
    });
  };

  // Card Status toggling inside flashcards revision
  const handleMarkStatus = (word: string, statusValue: CardStatus) => {
    const oldWord = words.find((w) => w.word === word);
    if (!oldWord) return;

    const oldStatus = oldWord.status;

    setState((prev) => {
      let nextStreak = prev.streak;
      let nextStars = prev.stars;

      const updatedWords = prev.words.map((w) => {
        if (w.word === word) {
          let updatedStreak = w.streak;
          let updatedStars = w.stars;

          if (statusValue === "known") {
            updatedStreak += 1;
            updatedStars += 2; // +2 stars for learning!
          } else {
            updatedStreak = 0;
          }

          return {
            ...w,
            status: statusValue,
            streak: updatedStreak,
            stars: updatedStars
          };
        }
        return w;
      });

      if (statusValue === "known" && oldStatus !== "known") {
        nextStreak += 1;
        nextStars += 2;
        // Trigger micro-burst Confetti animation on client
        setTimeout(() => triggerStarburst(), 10);
      } else if (statusValue === "known") {
        // already known but reviewed
        nextStars += 1;
      } else {
        nextStreak = 0; // broke study streak
      }

      return {
        ...prev,
        words: updatedWords,
        streak: nextStreak,
        stars: nextStars
      };
    });

    if (statusValue === "known") {
      triggerToast("🌟 認讀成功！獲得 2 粒星！");
    } else {
      triggerToast("📝 標記為需要再加溫習");
    }

    // Progress to index + 1
    const filteredDeck = getFilteredDeck();
    if (filteredDeck.length > 1) {
      setCardIndex((c) => (c + 1) % filteredDeck.length);
    }
  };

  // Revision Deck filter calculator
  const getFilteredDeck = (): WordItem[] => {
    let deck = [...words];

    // Filter by Selected Category
    if (studyCategoryFilter !== "all") {
      deck = deck.filter((w) => (w.category || "未分類") === studyCategoryFilter);
    }

    // Filter by explicitly toggled words (exclude mapped falses)
    deck = deck.filter((w) => enabledStudyWords[w.word] !== false);

    // Filter by Known / To review status inside Study Segment
    if (studyFilter === "known") {
      deck = deck.filter((w) => w.status === "known");
    } else if (studyFilter === "review") {
      deck = deck.filter((w) => w.status !== "known");
    }

    // Search query index matching
    const q = searchTerm.trim();
    if (q) {
      deck = deck.filter((w) => w.word.includes(q));
    }

    // Shuffle Order (use deterministic hashing or inline shuffle)
    if (deckOrder === "shuffle") {
      // Deterministic sort based on characters to keep stable index
      deck.sort((a, b) => {
        const sumA = a.word.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const sumB = b.word.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
        return sumA - sumB;
      });
    }

    return deck;
  };

  // Quick Action navigation inside revisions
  const handleNavPrev = () => {
    const deck = getFilteredDeck();
    if (deck.length === 0) return;
    setCardIndex((c) => (c - 1 + deck.length) % deck.length);
  };

  const handleNavNext = () => {
    const deck = getFilteredDeck();
    if (deck.length === 0) return;
    setCardIndex((c) => (c + 1) % deck.length);
  };

  const handleShuffleCard = () => {
    const deck = getFilteredDeck();
    if (deck.length <= 1) {
      triggerToast("📋 詞庫中可供隨機抽取的詞語不足");
      return;
    }
    let nextIdx = cardIndex;
    while (nextIdx === cardIndex) {
      nextIdx = Math.floor(Math.random() * deck.length);
    }
    setCardIndex(nextIdx);
    triggerToast("🎲 成功抽取一張新卡片");
  };

  // Preset quick navigation to studying based on selected suggestion
  const handleStartSuggestions = (wordList: string[]) => {
    if (wordList.length === 0) return;
    setStudyFilter("all");
    setSearchTerm("");
    const deck = getFilteredDeck();
    const targetIndex = deck.findIndex((w) => w.word === wordList[0]);
    if (targetIndex >= 0) {
      setCardIndex(targetIndex);
    }
    setActiveView("cards");
    triggerToast("🎒 以今日建議詞語開始溫習！");
  };

  // OCR Upload handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        setImagePreview(event.target.result);
        setOcrError(null);
        setOcrCandidates([]);
      }
    };
    reader.onerror = () => {
      setOcrError("讀取相片失敗，請重新拍攝。");
    };
    reader.readAsDataURL(file);
    e.target.value = ""; // Clear file target
  };

  // Call server OCR
  const handleProcessOCR = async (processedBase64: string) => {
    setIsProcessingOCR(true);
    setOcrError(null);
    setOcrCandidates([]);

    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: processedBase64,
          mimeType: "image/jpeg"
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "OCR request failed on server side.");
      }

      const extracted: string[] = data.words || [];
      setOcrCandidates(extracted);

      // Default select all candidates that don't already exist in the database
      const existingWords = new Set(words.map((w) => w.word));
      const selectionMap: Record<string, boolean> = {};
      extracted.forEach((cand) => {
        selectionMap[cand] = !existingWords.has(cand);
      });
      setSelectedCandidates(selectionMap);

      if (extracted.length > 0) {
        triggerToast(`🎉 成功識别！找到 ${extracted.length} 個Traditional Chinese詞語`);
      } else {
        triggerToast("⚠️ 成功辨識，但沒有篩選出符合的中文詞組");
      }
    } catch (err: any) {
      console.error(err);
      setOcrError(err.message || "無法連線至辨識伺服器，請確保配置了 GEMINI_API_KEY。");
    } finally {
      setIsProcessingOCR(false);
    }
  };

  const handleCandidateToggleAll = () => {
    const allChecked = ocrCandidates.every((c) => selectedCandidates[c]);
    const nextMap: Record<string, boolean> = {};
    ocrCandidates.forEach((c) => {
      nextMap[c] = !allChecked;
    });
    setSelectedCandidates(nextMap);
  };

  const handleImportOCRCandidates = () => {
    const selectedList = ocrCandidates.filter((cand) => selectedCandidates[cand]);
    if (selectedList.length === 0) {
      triggerToast("⚠️ 未選取任何詞語！");
      return;
    }

    let newlyAdded = 0;
    const currentWords = new Set(words.map((w) => w.word));
    const appendItems: WordItem[] = [];
    const catToUse = showCustomAddCategoryInput ? customAddCategory : addSelectedCategory;
    const finalCat = (catToUse || "未分類").trim() || "未分類";

    selectedList.forEach((w) => {
      if (!currentWords.has(w)) {
        appendItems.push({
          word: w,
          status: "new",
          streak: 0,
          stars: 0,
          dateAdded: new Date().toISOString(),
          category: finalCat
        });
        newlyAdded++;
      }
    });

    if (appendItems.length > 0) {
      setState((prev) => ({
        ...prev,
        words: [...prev.words, ...appendItems]
      }));
    }

    triggerToast(`🗳️ 成功匯入 ${newlyAdded} 個新詞語到分類「${finalCat}」！`);
    
    // Clear state & navigate
    setOcrCandidates([]);
    setImagePreview(null);
    setCustomAddCategory("");
    setShowCustomAddCategoryInput(false);
    setActiveView("list");
  };

  // Danger Admin control handlers
  const handleResetProgress = () => {
    const confirmReset = window.confirm("♻️ 確定要重置所有詞語的學習進度（連中、累積星星、精熟標記）嗎？");
    if (!confirmReset) return;

    setState((prev) => ({
      ...prev,
      streak: 0,
      stars: 0,
      words: prev.words.map((w) => ({
        ...w,
        status: "new",
        streak: 0,
        stars: 0
      }))
    }));
    triggerToast("♻️ 進度及成就記錄已完全重設");
  };

  const handleClearAllWords = () => {
    const confirmClear = window.confirm("🗑️ 確定要完全清空名單上的所有詞語嗎？此操作將清空數據庫。");
    if (!confirmClear) return;

    setState((prev) => ({
      ...prev,
      words: [],
      streak: 0,
      stars: 0
    }));
    triggerToast("🗑️ 已清空數據庫內所有詞組");
    setCardIndex(0);
  };

  const handleRestoreStarterPack = () => {
    const confirmRestore = window.confirm("📦 確定要將 53 個預設的香港小學經典常考詞語還原入字庫嗎？重複的詞語將自動跳過。");
    if (!confirmRestore) return;

    const existingColors = new Set(words.map((w) => w.word));
    const appendArr: WordItem[] = [];
    let added = 0;

    const STARTER_PACK = [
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

    STARTER_PACK.forEach((token) => {
      if (!existingColors.has(token)) {
        let cat = "未分類";
        if (["金屬", "非金屬", "熱傳導", "收縮", "膨脹", "導熱體", "水蒸氣", "積聚"].includes(token)) {
          cat = "常識科";
        } else if (["刺傷", "灼傷", "濕滑", "防曬霜", "雷暴"].includes(token)) {
          cat = "安全與生活";
        } else if (["彩虹", "降雨", "霜凍", "自然現象", "太陽", "炎熱", "上端", "燃燒"].includes(token)) {
          cat = "自然與氣象";
        } else if (["廿四味", "菊花茶", "長洲太平清醮", "飲涼茶", "涼枕", "涼蓆"].includes(token)) {
          cat = "本地文化";
        } else if (["奶茶", "波羅包", "地道美食", "發泡膠", "毛巾"].includes(token)) {
          cat = "香港美食";
        } else if (["提醒", "宣傳", "分辨", "視線平視", "經驗", "渣打香港馬拉松"].includes(token)) {
          cat = "中文科";
        } else if (["量度", "刻度線", "攝氏", "華氏", "保溫"].includes(token)) {
          cat = "測量與科學";
        }

        appendArr.push({
          word: token,
          status: "new",
          streak: 0,
          stars: 0,
          dateAdded: new Date().toISOString(),
          category: cat
        });
        added++;
      }
    });

    if (appendArr.length > 0) {
      setState((prev) => ({
        ...prev,
        words: [...prev.words, ...appendArr]
      }));
    }
    triggerToast(`📦 成功還原並加載了 ${added} 個常考Traditional Chinese詞語`);
  };

  // Stats calculations
  const totalWords = words.length;
  const knownCount = words.filter((w) => w.status === "known").length;
  const reviewCount = words.filter((w) => w.status === "review").length;
  const newCount = totalWords - knownCount - reviewCount;
  const progressRatio = totalWords > 0 ? (knownCount / totalWords) * 100 : 0;

  // Find the highest rank whose requiredPercent is satisfied
  const currentRankIndex = LEGO_RANKS.reduce((acc, rank, index) => {
    if (progressRatio >= rank.requiredPercent) {
      return index;
    }
    return acc;
  }, 0);

  const currentRank = LEGO_RANKS[currentRankIndex];
  const nextRank = currentRankIndex < LEGO_RANKS.length - 1 ? LEGO_RANKS[currentRankIndex + 1] : null;

  // Helper to find exact known count needed for a target percentage
  const getRequiredKnownCountForPercent = (pct: number) => {
    if (totalWords <= 0) return 0;
    return Math.ceil((pct / 100) * totalWords);
  };

  const wordsNeededForNextRank = nextRank 
    ? Math.max(0, getRequiredKnownCountForPercent(nextRank.requiredPercent) - knownCount)
    : 0;

  // Extract unique categories dynamically from list
  const uniqueCategories = Object.keys(
    words.reduce<Record<string, boolean>>((acc, w) => {
      if (w.category && w.category !== "未分類") {
        acc[w.category] = true;
      }
      return acc;
    }, {})
  ).sort((a, b) => {
    if (categorySortType === "count") {
      const countA = words.filter((w) => (w.category || "未分類") === a).length;
      const countB = words.filter((w) => (w.category || "未分類") === b).length;
      if (countB !== countA) {
        return countB - countA;
      }
      return a.localeCompare(b, "zh-HK");
    } else {
      return a.localeCompare(b, "zh-HK");
    }
  });

  // Revision card calculation
  const studyDeck = getFilteredDeck();
  const currentCard = studyDeck[cardIndex] || null;

  // List view search matching
  const getFilteredListWords = (): WordItem[] => {
    let list = [...words];
    const q = listSearch.trim();
    if (q) {
      list = list.filter((w) => w.word.includes(q));
    }
    if (listFilter === "known") {
      list = list.filter((w) => w.status === "known");
    } else if (listFilter === "review") {
      list = list.filter((w) => w.status === "review");
    } else if (listFilter === "new") {
      list = list.filter((w) => w.status === "new");
    }
    
    // Filter by listCategoryFilter
    if (listCategoryFilter !== "all") {
      list = list.filter((w) => (w.category || "未分類") === listCategoryFilter);
    }
    return list;
  };

  const visibleList = getFilteredListWords();
  const achievements = checkAchievements(words, streak, stars);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-28">
      
      {/* Decorative StarBursts animation particles */}
      {sparkles.map((sp) => (
        <div
          key={sp.id}
          className="fixed pointer-events-none rounded-full z-50 animate-ping"
          style={{
            left: sp.x,
            top: sp.y,
            width: "12px",
            height: "12px",
            backgroundColor: sp.color,
            boxShadow: `0 0 10px ${sp.color}`
          }}
        />
      ))}

      {/* Floating Status Toaster Alert */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-full bg-slate-900/95 text-white text-xs font-extrabold flex items-center gap-2 shadow-xl animate-toast-fade-in transition-all">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-spin-slow" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* App Core Views container */}
      <main className="max-w-md mx-auto px-4 pt-4 pb-12">
        
        {/* Top Header Bar with Brand and Settings button */}
        <div className="flex items-center justify-between mb-4 bg-white/90 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎒</span>
            <span className="font-black text-xs text-slate-800 tracking-tight">小學中文詞語 Flashcards</span>
          </div>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-700 hover:text-indigo-600 text-xs font-extrabold rounded-xl transition-all active:scale-95 cursor-pointer shadow-2xs"
            title="開啟系統設定"
          >
            <Settings className="w-3.5 h-3.5 text-indigo-500" />
            <span>設定</span>
            {reminderEnabled && (
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </button>
        </div>
        
        {/* ==================== HOME VIEW ==================== */}
        {activeView === "home" && (
          <div className="space-y-4">
            
            {/* Elegant Display Welcome Banner Layout */}
            <div className="p-5 rounded-3xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-xl relative overflow-hidden">
              <div className="absolute right-[-15px] bottom-[-15px] text-white/10 text-9xl font-black select-none pointer-events-none">
                字
              </div>
              <div className="relative z-10 space-y-1">
                <span className="text-[10px] uppercase font-black bg-white/20 px-2.5 py-1 rounded-full tracking-wider">
                  🎒 Hong Kong • Primary School Revision Matcher
                </span>
                <h1 className="text-2xl font-black tracking-wide pt-1">
                  🏫 粵普雙語 ‧ 詞語 Flash Cards
                </h1>
                <p className="text-xs text-indigo-100 font-medium leading-relaxed max-w-[85%] pt-1">
                  專為香港小學生溫習詞語設計！手寫功課拍照即能自動提取中文詞彙，並支援普通話、廣東話標準配音。
                </p>
                
                {/* Real-time Voice pronunciation selector on banner */}
                <div className="pt-4 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-indigo-100 flex items-center gap-1">
                    <Languages className="w-3.5 h-3.5 text-sky-200" />
                    預設發讀語言：
                  </span>
                  
                  <button
                    onClick={toggleVoiceLanguage}
                    className="text-xs bg-white text-indigo-600 font-extrabold px-3 py-1.5 rounded-xl shadow-md cursor-pointer hover:bg-slate-50 transition-colors flex items-center gap-1.5 active:scale-95"
                  >
                    <span>{voiceLanguage === "cantonese" ? "廣東話 (Cantonese)" : "普通話 (Putonghua)"}</span>
                    <span className="text-[10px] text-indigo-400">切換 🔊</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Metric Statistics Summary Grid */}
            <div className="grid grid-cols-4 gap-2.5">
              <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-extrabold tracking-wider block">總詞語</span>
                <span className="text-lg font-black text-slate-800">{totalWords}</span>
              </div>
              <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-extrabold tracking-wider block block">已精熟</span>
                <span className="text-lg font-black text-emerald-600">{knownCount}</span>
              </div>
              <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-center flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-400 font-extrabold tracking-wider flex items-center gap-0.5 justify-center">連中 🔥</span>
                <span className="text-lg font-black text-amber-600">{streak}</span>
              </div>
              <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-sm text-center flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-400 font-extrabold tracking-wider flex items-center gap-0.5 justify-center">星星 🌟</span>
                <span className="text-lg font-black text-indigo-600">{stars}</span>
              </div>
            </div>

            {/* Study Progress overview track card */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between font-extrabold text-xs">
                <span className="text-slate-600 flex items-center gap-1">📈 學習熟練度總理</span>
                <span className="text-indigo-600 font-black">{knownCount} / {totalWords} ({Math.round(progressRatio)}%)</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>

              {/* Home Quick Launch buttons */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => {
                    setStudyFilter("all");
                    setActiveView("cards");
                  }}
                  className="w-full py-4 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl shadow-lg shadow-indigo-150 transition-all flex items-center justify-center gap-1.5 cursor-pointer text-sm"
                >
                  <BookOpen className="w-4.5 h-4.5" />
                  開始溫習字卡
                </button>

                <button
                  onClick={() => {
                    setActiveView("flash");
                  }}
                  className="w-full py-4 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold rounded-2xl shadow-lg shadow-amber-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer text-sm"
                >
                  <Zap className="w-4.5 h-4.5 text-white animate-pulse" />
                  進入智能閃視訓練 (Rapid Flash)
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setActiveView("camera")}
                    className="py-3.5 px-3 bg-sky-50 border border-sky-100 text-sky-700 font-extrabold rounded-2xl flex items-center justify-center gap-1 text-xs hover:bg-sky-100 transition-colors"
                  >
                    <Camera className="w-4 h-4 text-sky-500" />
                    拍照加入詞彙
                  </button>

                  <button
                    onClick={() => setActiveView("list")}
                    className="py-3.5 px-3 bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold rounded-2xl flex items-center justify-center gap-1 text-xs hover:bg-indigo-100 transition-colors"
                  >
                    <Library className="w-4 h-4 text-indigo-500" />
                    查看詞語清單
                  </button>
                </div>
              </div>
            </div>

            {/* Daily AI recommendations and study suggestion */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-[13px] text-slate-800 flex items-center gap-1">
                  💡 今日學習建議詞彙
                </h3>
                <span className="text-[10px] bg-slate-100 px-2.5 py-1 text-slate-500 font-extrabold rounded-full">
                  隨機抽選 5
                </span>
              </div>

              {suggestedWords.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedWords.map((word) => (
                      <span 
                        key={word}
                        className="text-xs font-bold px-3 py-1.5 bg-slate-50 text-slate-700 rounded-xl border border-slate-150"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => handleStartSuggestions(suggestedWords)}
                    className="w-full py-2.5 px-4 rounded-xl border border-indigo-200 text-indigo-600 bg-indigo-50 text-xs font-extrabold hover:bg-indigo-100/50 transition-all flex items-center justify-center gap-1"
                  >
                    使用以上詞語開始字卡學習 🚀
                  </button>
                </div>
              ) : (
                <p className="text-center text-xs font-bold text-emerald-600 py-3">
                  🎉 全部詞組都已經精熟熟練囉！您真棒！
                </p>
              )}
            </div>

            {/* Simple Help instructions banner */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100/50 text-slate-600 text-xs leading-relaxed space-y-1">
              <span className="font-extrabold text-amber-800 flex items-center gap-1 text-[13px]">
                💡 初次學習小指引：
              </span>
              <p>
                1. 詞彙目前默認有 53 個常見考詞。可自由增加。<br />
                2. 點按下方相簿/相機將作業拍照，AI 圖像技術和黑白對比度預處理，能實現手寫體超高準度識别！<br />
                3. 使用 <strong>普通話 / 廣東話</strong> 語音朗讀，引導孩子大聲朗讀其意思。
              </p>
            </div>
          </div>
        )}


        {/* ==================== CARDS VIEW ==================== */}
        {activeView === "cards" && (
          <div className="space-y-4">

            {/* Dynamic Categories Selection & Word Target Configuration */}
            <div className="bg-white p-4.5 rounded-3xl border border-slate-100 shadow-sm space-y-3.5 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                  🎯 選擇溫習範圍 (直接點選分類及字組)
                </span>
                <span className="text-[10px] font-black bg-indigo-50 text-indigo-650 px-2.5 py-1 rounded-full shadow-3xs">
                  溫習中：{studyDeck.length} 個字
                </span>
              </div>

              {/* Category Sorting Options */}
              <div className="flex items-center justify-between bg-slate-50/50 p-2 rounded-2xl border border-slate-100 gap-2">
                <span className="text-[10px] text-slate-400 font-extrabold flex items-center gap-1">
                  ↕️ 分類標籤排序：
                </span>
                <div className="inline-flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setCategorySortType("count")}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer ${
                      categorySortType === "count"
                        ? "bg-white text-indigo-600 shadow-xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    按詞彙數量 📊
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategorySortType("alphabetical")}
                    className={`px-3 py-1 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer ${
                      categorySortType === "alphabetical"
                        ? "bg-white text-indigo-600 shadow-xs"
                        : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    按字母順序 📝
                  </button>
                </div>
              </div>

              {/* Category selector pill items */}
              <div className="flex flex-wrap gap-1.5 py-1.5 border-b border-rose-50/10">
                <button
                  key="all"
                  onClick={() => {
                    setStudyCategoryFilter("all");
                    setCardIndex(0);
                  }}
                  className={`px-3 py-1.5 text-xs font-black rounded-full border transition-all cursor-pointer ${
                    studyCategoryFilter === "all"
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100/60"
                  }`}
                >
                  📂 全部分類 ({words.length})
                </button>
                {uniqueCategories.map((catName) => {
                  const count = words.filter((w) => (w.category || "未分類") === catName).length;
                  return (
                    <button
                      key={catName}
                      onClick={() => {
                        setStudyCategoryFilter(catName);
                        setCardIndex(0);
                      }}
                      className={`px-3 py-1.5 text-xs font-black rounded-full border transition-all cursor-pointer ${
                        studyCategoryFilter === catName
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100/60"
                      }`}
                    >
                      🏷️ {catName} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Sub-Selection Checklist of Words inside targeted Category */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-extrabold block">
                    直接點選分類下的字詞作為温習範圍：
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const affectedWords = words.filter(w => studyCategoryFilter === "all" || (w.category || "未分類") === studyCategoryFilter).map(w => w.word);
                        const nextMap = { ...enabledStudyWords };
                        affectedWords.forEach(w => {
                          nextMap[w] = true;
                        });
                        setEnabledStudyWords(nextMap);
                        setCardIndex(0);
                        triggerToast("✅ 已全選目前分類下的所有生字");
                      }}
                      className="text-[9px] font-extrabold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded transition-colors"
                    >
                      全選
                    </button>
                    <button
                      onClick={() => {
                        const affectedWords = words.filter(w => studyCategoryFilter === "all" || (w.category || "未分類") === studyCategoryFilter).map(w => w.word);
                        const nextMap = { ...enabledStudyWords };
                        affectedWords.forEach(w => {
                          nextMap[w] = false;
                        });
                        setEnabledStudyWords(nextMap);
                        setCardIndex(0);
                        triggerToast("⏺️ 已取消勾選目前分類的生字");
                      }}
                      className="text-[9px] font-extrabold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
                    >
                      清空
                    </button>
                  </div>
                </div>

                <div className="max-h-[140px] overflow-y-auto border border-slate-100 rounded-xl p-2.5 bg-slate-50/50 flex flex-wrap gap-1.5 scrollbar-thin">
                  {words
                    .filter(w => studyCategoryFilter === "all" || (w.category || "未分類") === studyCategoryFilter)
                    .map((w) => {
                      const isCheck = enabledStudyWords[w.word] !== false;
                      const statusIcon = w.status === "known" ? "🌟" : w.status === "review" ? "📝" : "🌱";
                      return (
                        <button
                          key={w.word}
                          onClick={() => {
                            setEnabledStudyWords(prev => ({
                              ...prev,
                              [w.word]: !isCheck
                            }));
                            setCardIndex(0);
                          }}
                          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-xl border cursor-pointer select-none transition-all ${
                            isCheck
                              ? "bg-white border-indigo-200 text-indigo-700 shadow-xs"
                              : "bg-slate-100/75 border-slate-200/80 text-slate-400 line-through decoration-slate-300"
                          }`}
                        >
                          <span className="text-[10px] text-indigo-600">{isCheck ? "☑️" : "⬜"}</span>
                          <span>{w.word}</span>
                          <span className="text-[9px] opacity-75">{statusIcon}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
            
            {/* Core Segment Controls card */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3.5">
              
              {/* Revision Filters Tab select */}
              <div className="flex bg-slate-100/80 p-1 rounded-2xl">
                {(["all", "review", "known"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      setStudyFilter(mode);
                      setCardIndex(0);
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      studyFilter === mode 
                        ? "bg-white text-slate-800 shadow-xs" 
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {mode === "all" ? "全部詞語" : mode === "review" ? "待溫習" : "已精熟"}
                  </button>
                ))}
              </div>

              {/* Revise Search within cards */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-150 rounded-2xl">
                <Search className="w-4.5 h-4.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜尋詞語..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCardIndex(0);
                  }}
                  className="bg-transparent border-0 outline-none text-xs w-full font-bold focus:ring-0"
                />
                {searchTerm && (
                  <button 
                    onClick={() => {
                      setSearchTerm("");
                      setCardIndex(0);
                    }} 
                    className="text-xs font-bold text-slate-400"
                  >
                    清除
                  </button>
                )}
              </div>

              {/* Order Select + Mode Challenge Dropdowns */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-extrabold pl-1">詞卡次序</span>
                  <select
                    value={deckOrder}
                    onChange={(e) => {
                      setDeckOrder(e.target.value as DeckOrder);
                      setCardIndex(0);
                    }}
                    className="w-full px-3 py-2 text-xs font-extrabold bg-slate-50 border border-slate-150 rounded-xl outline-none"
                  >
                    <option value="original">原本次序 (Sequential)</option>
                    <option value="shuffle">隨機抽選 (Shuffled)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-extrabold pl-1">小挑戰任務</span>
                  <select
                    value={challengeMode}
                    onChange={(e) => setChallengeMode(e.target.value as ChallengeMode)}
                    className="w-full px-3 py-2 text-xs font-extrabold bg-slate-50 border border-slate-150 rounded-xl outline-none"
                  >
                    <option value="mixed">挑戰：混合任務 🎯</option>
                    <option value="reading">挑戰：發音朗讀 🗣️</option>
                    <option value="meaning">挑戰：詞意解釋 💭</option>
                    <option value="sentence">挑戰：口頭造句 ✍️</option>
                  </select>
                </div>
              </div>

              {/* Inline Quick word adding support Multiple comma splitting */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500">
                  <span>✍️ 手動快速新增：</span>
                  <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full text-[10px]">可一次輸入多個</span>
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="輸入詞語（可用、，空格 newline 分隔）"
                    value={bulkInput}
                    onChange={(e) => setBulkInput(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-400"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleBulkAdd();
                    }}
                  />
                  <button
                    onClick={handleBulkAdd}
                    className="bg-indigo-600 text-white font-extrabold px-3 py-2 text-xs rounded-xl hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
                  >
                    加入
                  </button>
                </div>

                {/* Category selector for quick additions */}
                <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                  <span className="text-[10px] text-slate-400 font-extrabold pl-1">📁 生字分類：</span>
                  <select
                    value={showCustomAddCategoryInput ? "NEW" : addSelectedCategory}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "NEW") {
                        setShowCustomAddCategoryInput(true);
                      } else {
                        setShowCustomAddCategoryInput(false);
                        setAddSelectedCategory(val);
                      }
                    }}
                    className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg outline-none font-bold text-[10px] text-slate-600 max-w-[125px]"
                  >
                    <option value="未分類">未分類</option>
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="NEW">➕ 自訂新分類...</option>
                  </select>

                  {showCustomAddCategoryInput && (
                    <input
                      type="text"
                      placeholder="新分類名稱..."
                      value={customAddCategory}
                      onChange={(e) => setCustomAddCategory(e.target.value)}
                      className="px-2.5 py-1 bg-slate-50 border border-indigo-200 rounded-lg outline-none text-[10px] font-bold text-slate-700 w-[110px]"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Flash card module stage */}
            <FlashcardContainer
              wordItem={currentCard}
              currentIndex={cardIndex}
              totalCount={studyDeck.length}
              onPrev={handleNavPrev}
              onNext={handleNavNext}
              onRandom={handleShuffleCard}
              onMarkStatus={(status) => currentCard && handleMarkStatus(currentCard.word, status)}
              onDelete={handleDeleteWord}
              voiceLanguage={voiceLanguage}
              onLanguageToggle={toggleVoiceLanguage}
              challengeMode={challengeMode}
              triggerToast={triggerToast}
            />
          </div>
        )}


        {/* ==================== CAMERA/OCR VIEW ==================== */}
        {activeView === "camera" && (
          <div className="space-y-4">
            
            {/* Header Header section */}
            <div className="text-center space-y-1 py-1">
              <h2 className="text-xl font-black text-slate-800">📷 影相加詞語</h2>
              <p className="text-xs text-slate-500 font-medium">使用高精度傳統中文 OCR，手寫體亦能極致解析 📄</p>
            </div>

            {/* Custom preprocessor image controller OR upload choices */}
            {!imagePreview ? (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-center space-y-5">
                <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-sky-400 text-white rounded-2xl flex items-center justify-center mx-auto shadow-md">
                  <Camera className="w-8 h-8" />
                </div>
                
                <div className="space-y-1.5">
                  <h3 className="font-extrabold text-[15px] text-slate-800">拍照或上傳詞組筆記</h3>
                  <p className="text-xs text-slate-400 max-w-[85%] mx-auto leading-relaxed">
                    請對準教科書中的生詞表或學生作業中的手寫體。AI 會將文字一鍵提取轉換為訓練字卡。
                  </p>
                </div>

                {/* File snap trigger buttons */}
                <div className="flex flex-col gap-2.5 pt-2 max-w-[240px] mx-auto">
                  <label className="py-3 px-4 bg-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-indigo-150 cursor-pointer hover:bg-indigo-700 transition-colors flex items-center justify-center gap-1.5 active:scale-95">
                    📷 使用相機拍攝
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  <label className="py-3 px-4 bg-slate-100 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-200 transition-colors flex items-center justify-center gap-1.5 active:scale-95">
                    🖼️ 從相冊選擇相片
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ) : (
              /* Image Preprocessing Slider panel */
              <ImagePreprocessor
                imageSrc={imagePreview}
                onProcessed={handleProcessOCR}
                onCancel={() => {
                  setImagePreview(null);
                  setOcrCandidates([]);
                  setOcrError(null);
                }}
                isProcessingOCR={isProcessingOCR}
              />
            )}

            {/* Loading / Diagnostic state feedback */}
            {isProcessingOCR && (
              <div className="p-6 bg-white rounded-2xl border border-indigo-100 shadow-md text-center space-y-3.5">
                <div className="flex items-center justify-center">
                  <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-indigo-700">Gemini 3.5 Flash 正在解析中文筆跡...</p>
                  <p className="text-[10px] text-slate-400">系統正在修正光線偏角，並精確偵測手寫傳統中文字...</p>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[180px] mx-auto">
                  <div className="h-full bg-indigo-500 rounded-full animate-[loading_2s_infinite] w-1/2"></div>
                </div>
              </div>
            )}

            {/* OCR parse Error banner */}
            {ocrError && (
              <div className="p-4 bg-rose-50 text-rose-700 text-xs font-bold rounded-2xl border border-rose-100 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                <div>
                  <p className="font-extrabold text-rose-800">辨識失敗 Alert</p>
                  <p className="text-[11px] leading-relaxed mt-0.5 font-medium">{ocrError}</p>
                </div>
              </div>
            )}

            {/* Extracted Candidates Display checkboxes list */}
            {ocrCandidates.length > 0 && (
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800">
                      💡 解析出的中文候選詞組 ({ocrCandidates.filter(c => selectedCandidates[c]).length} / {ocrCandidates.length})
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium">請勾選需要加入溫習卡片的名冊詞組</p>
                  </div>

                  <button
                    onClick={handleCandidateToggleAll}
                    className="text-xs font-extrabold text-indigo-600 py-1 px-2.5 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
                  >
                    {ocrCandidates.every(c => selectedCandidates[c]) ? "取消全選" : "一鍵全選"}
                  </button>
                </div>

                {/* Candidate grid lists checkboxes */}
                <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {ocrCandidates.map((cand) => {
                    const isSelected = !!selectedCandidates[cand];
                    const exists = words.some((w) => w.word === cand);

                    return (
                      <div
                        key={cand}
                        onClick={() => setSelectedCandidates((prev) => ({ ...prev, [cand]: !prev[cand] }))}
                        className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-bold cursor-pointer select-none transition-all ${
                          isSelected
                            ? "bg-indigo-50/55 border-indigo-200 text-indigo-800 shadow-xs"
                            : "bg-slate-55 border-slate-100/85 text-slate-600"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          )}
                          <span className="text-13px font-bold">{cand}</span>
                        </div>
                        
                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-md ${
                          exists 
                            ? "bg-slate-100 text-slate-400" 
                            : "bg-emerald-50 text-emerald-600"
                        }`}>
                          {exists ? "已存在" : "✨ 新詞"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Category assignment selector for OCR list import */}
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-150 space-y-2 mb-3.5">
                  <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
                    <span>📁 指定匯入的生字分類：</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={showCustomAddCategoryInput ? "NEW" : addSelectedCategory}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "NEW") {
                          setShowCustomAddCategoryInput(true);
                        } else {
                          setShowCustomAddCategoryInput(false);
                          setAddSelectedCategory(val);
                        }
                      }}
                      className="flex-1 px-3 py-2 text-xs font-black bg-white border border-slate-200 rounded-xl outline-none"
                    >
                      <option value="未分類">未分類</option>
                      {uniqueCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="NEW">➕ 自訂新分類...</option>
                    </select>

                    {showCustomAddCategoryInput && (
                      <input
                        type="text"
                        placeholder="輸入全新分類名稱..."
                        value={customAddCategory}
                        onChange={(e) => setCustomAddCategory(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs font-bold bg-white border border-indigo-200 rounded-xl outline-none"
                      />
                    )}
                  </div>
                </div>

                {/* Submit selection list */}
                <button
                  onClick={handleImportOCRCandidates}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-150 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check className="w-4.5 h-4.5" />
                  確定：匯入所選詞語 to Word List list
                </button>
              </div>
            )}
          </div>
        )}


        {/* ==================== LIST VIEW ==================== */}
        {activeView === "list" && (
          <div className="space-y-4">
            
            {/* Grid Search and status summary header */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">字庫總覽</span>
                <span className="text-xs font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">
                  共儲存 {visibleList.length} / {totalWords} 個詞彙
                </span>
              </div>

              {/* List Search */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-150 rounded-2xl">
                <Search className="w-4.5 h-4.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜尋詞彙清單..."
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  className="bg-transparent border-0 outline-none text-xs w-full font-bold focus:ring-0"
                />
              </div>

              {/* Tab Category select filters */}
              <div className="flex bg-slate-100 p-1 rounded-2xl">
                {([
                  { id: "all", lab: "全部" },
                  { id: "new", lab: "新學習" },
                  { id: "review", lab: "待溫" },
                  { id: "known", lab: "已識" }
                ] as const).map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setListFilter(filter.id)}
                    className={`flex-1 py-1 px-1.5 rounded-lg text-xs font-bold transition-all transition-colors ${
                      listFilter === filter.id 
                        ? "bg-white text-slate-800 shadow-xs" 
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    {filter.lab}
                  </button>
                ))}
              </div>

              {/* List Category selecting dropdown filter */}
              <div className="flex items-center gap-1.5 pt-1 text-xs">
                <span className="text-[10px] text-slate-400 font-extrabold pr-0.5 whitespace-nowrap">📂 分類篩選：</span>
                <select
                  value={listCategoryFilter}
                  onChange={(e) => setListCategoryFilter(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl outline-none"
                >
                  <option value="all">📂 列出所有分類 ({words.length})</option>
                  {uniqueCategories.map(cat => (
                    <option key={cat} value={cat}>🏷️ {cat} ({words.filter(w=> (w.category || "未分類") === cat).length} 個詞)</option>
                  ))}
                  <option value="未分類">🏷️ 未分類 ({words.filter(w=> (w.category || "未分類") === "未分類").length} 個詞)</option>
                </select>
              </div>
            </div>

            {/* Extracted Chip vocabularies container */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
              {visibleList.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {visibleList.map((item) => {
                      const st = item.status;
                      const statusClass = 
                        st === "known"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100/80 hover:bg-emerald-100/50"
                          : st === "review"
                          ? "bg-amber-50 text-amber-700 border-amber-100/80 hover:bg-amber-100/50"
                          : "bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-150/40";

                      return (
                        <button
                          key={item.word}
                          onClick={() => {
                            // Find corresponding deck index and shift
                            setStudyFilter("all");
                            setSearchTerm("");
                            const deck = getFilteredDeck();
                            const idx = deck.findIndex((w) => w.word === item.word);
                            if (idx >= 0) {
                              setCardIndex(idx);
                            }
                            setActiveView("cards");
                            triggerToast(`🏷️ 加載詞彙：${item.word}`);
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            handleDeleteWord(item.word);
                          }}
                          className={`text-xs font-bold px-3 py-2 rounded-xl border flex items-center gap-1.5 cursor-pointer select-none transition-all duration-150 ${statusClass}`}
                          title="點擊溫習此字，點🏷️修改分類，按⚡加入/移出閃視，右鍵刪除"
                        >
                          <span>{item.word}</span>

                          {/* Dynamic click-to-edit Category tag badge inside the chip bubble */}
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingCategoryWord(item.word);
                              setNewCategoryName(item.category || "未分類");
                            }}
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-white/70 hover:bg-white text-[9px] text-slate-850 rounded font-black border border-slate-205 shadow-2xs transition-colors hover:border-indigo-250 cursor-pointer"
                            title="修改分類標記"
                          >
                            🏷️ <span className="max-w-[70px] truncate">{item.category || "未分類"}</span>
                          </span>

                          <span className="text-[8px] opacity-70">
                            {st === "known" ? "🌟" : st === "review" ? "📝" : "🌱"}
                          </span>
                          
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleFlashWord(item.word);
                              triggerToast(`${item.selectedForFlash ? "❌ 已移出" : "⚡ 已加入"}閃視名單：「${item.word}」`);
                            }}
                            className={`ml-0.5 px-0.5 rounded cursor-pointer transition-all active:scale-90 ${
                              item.selectedForFlash 
                                ? "text-amber-500 scale-110 drop-shadow-xs font-black" 
                                : "text-slate-300 hover:text-amber-500"
                            }`}
                            title={item.selectedForFlash ? "已選入閃視。點擊移出。" : "未選入閃視。點擊加入。"}
                          >
                            ⚡
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400 text-center font-medium block">
                    💡 手機用戶：點擊詞彙氣泡即可快捷跳轉到該詞彙的「溫習字卡」！
                  </p>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs font-bold space-y-1">
                  <p>📪 暫時沒有符合條件的中文詞彙</p>
                  <p className="text-[11px] text-slate-300">可以去「首頁」或「影相」拍照提取哦！</p>
                </div>
              )}
            </div>

            {/* Danger Administration control systems */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-3">
              <h3 className="font-extrabold text-xs text-rose-600 pl-1">⚠️ 危險操作管理</h3>
              
              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="py-3 px-3 border border-dashed border-amber-300 text-amber-700 font-bold text-xs rounded-xl hover:bg-amber-50/50 transition-colors flex items-center justify-center gap-1 cursor-pointer leading-[1.2]"
                >
                  ♻️ 重設熟練度進度及獲得的星星數
                </button>

                <button
                  type="button"
                  onClick={handleClearAllWords}
                  className="py-3 px-3 border border-dashed border-rose-300 text-rose-700 font-bold text-xs rounded-xl hover:bg-rose-50/50 transition-colors flex items-center justify-center gap-1 cursor-pointer leading-[1.2]"
                >
                  🗑️ 完全清空當前名單儲存的所有詞
                </button>

                <button
                  type="button"
                  onClick={handleRestoreStarterPack}
                  className="py-4 px-4 bg-indigo-50 border border-indigo-150 text-indigo-700 font-extrabold text-xs rounded-xl hover:bg-indigo-100/55 transition-all flex items-center justify-center gap-1 cursor-pointer leading-[1.2]"
                >
                  📦 重新載入預設的 53 個香港考讀詞彙 (Starter)
                </button>
              </div>
            </div>
          </div>
        )}


        {/* ==================== STATS VIEW ==================== */}
        {activeView === "stats" && (
          <div className="space-y-4">
            
            {/* Headline Progress grids */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-extrabold block mb-1">完成度 (Progress)</span>
                <span className="text-xl font-black text-slate-800">{knownCount} / {totalWords}</span>
                <p className="text-[10px] text-slate-400 mt-1 font-bold">精熟熟練率：{Math.round(progressRatio)}%</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-center">
                <span className="text-[10px] text-slate-400 font-extrabold block mb-1">累積星星 (Stars)</span>
                <div className="inline-flex items-center gap-0.5 justify-center text-xl font-black text-indigo-600">
                  <Star className="w-5.5 h-5.5 text-indigo-500 fill-indigo-500" />
                  <span>{stars} 顆</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 font-bold">認讀正確即可持續累積！</p>
              </div>
            </div>

            {/* LEGO MINIFIGURE CORNER PROGRESS PANEL */}
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">🧑‍🚀</span>
                  <div>
                    <h3 className="font-extrabold text-xs text-slate-800">
                      學業成就 · 樂高小人軍功稱號
                    </h3>
                    <p className="text-[9px] text-slate-400 font-bold mt-0.5">精熟認讀百分比可獲取傳奇樂高配飾，最高登基為皇上！</p>
                  </div>
                </div>
                <span className="text-[10px] bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-black">
                  終極稱號：皇帝 👑
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
                {/* Visual Minifigure Avatar Block */}
                <div className="flex flex-col items-center justify-center p-4 bg-slate-50/80 border border-slate-200/50 rounded-2xl w-36 h-48 shrink-0 relative overflow-hidden shadow-inner">
                  <LegoMinifigure 
                    type={currentRank.type} 
                    className="w-28 h-36 drop-shadow-md hover:scale-105 transition-transform duration-300 ease-out" 
                  />
                  <div className="absolute bottom-1.5 bg-indigo-600 text-white text-[8px] font-black tracking-widest px-2 py-0.5 rounded-full shadow-xs">
                    目前裝扮
                  </div>
                </div>

                {/* Rank info */}
                <div className="flex-1 w-full space-y-3.5">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-black tracking-wider text-slate-400">當前學業段位 (Academic Rank)</span>
                    <h4 className={`text-[17px] font-black ${currentRank.textColor} tracking-tight`}>
                      {currentRank.name}
                    </h4>
                    <p className="text-[11px] font-bold text-slate-500 leading-normal italic">
                      {currentRank.quote}
                    </p>
                    <p className="text-[10.5px] font-bold text-slate-400 leading-relaxed mt-1">
                      {currentRank.description}
                    </p>
                  </div>

                  {/* Level Progression Indicator */}
                  {nextRank ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-extrabold">
                        <span className="text-slate-400">下一晉階：<span className="text-indigo-650 font-black">{nextRank.name}</span></span>
                        <span className="text-slate-500">
                          還差 <span className="text-indigo-700 font-extrabold">{wordsNeededForNextRank}</span> 個詞語
                        </span>
                      </div>
                      
                      {/* Detailed Progress bar */}
                      <div className="w-full bg-slate-100 rounded-full h-3 border border-slate-200/50 p-0.5 shadow-inner">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
                          style={{ 
                            width: `${Math.min(100, Math.max(0, ((progressRatio - currentRank.requiredPercent) / (nextRank.requiredPercent - currentRank.requiredPercent)) * 100))}%` 
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[8px] text-slate-400 font-black">
                        <span>目前已識 {Math.round(progressRatio)}% (屬 {currentRank.rangeText})</span>
                        <span>下階目標 {nextRank.requiredPercent}%</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-250 rounded-2xl">
                      <p className="text-xs font-black text-amber-800 text-center flex items-center justify-center gap-1.5">
                        👑 萬歲萬歲萬萬歲！你已達至九五至尊「皇上」殿堂！ 👑
                      </p>
                      <p className="text-[9.5px] font-bold text-amber-600 text-center mt-1">
                        感謝你對繁體字型校對做出的功勛偉績！
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Grid map of all Lego soldier milestones to see locked/unlocked */}
              <div className="space-y-2 pt-2 border-t border-slate-50">
                <span className="text-[10px] font-extrabold uppercase text-slate-455 block">樂高全稱號軍備手冊：</span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {LEGO_RANKS.map((r, rIdx) => {
                    const isUnlocked = progressRatio >= r.requiredPercent;
                    const isActive = currentRankIndex === rIdx;
                    return (
                      <div 
                        key={r.type}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-between gap-1.5 text-center transition-all ${
                          isActive 
                            ? "bg-indigo-50/50 border-indigo-300 shadow-2xs" 
                            : isUnlocked 
                              ? "bg-slate-50 border-slate-200" 
                              : "bg-slate-100/60 border-slate-100 opacity-50"
                        }`}
                      >
                        <LegoMinifigure 
                          type={r.type} 
                          width={44} 
                          height={54} 
                          className={`filter transition-all ${isUnlocked ? "" : "brightness-30 grayscale"}`}
                        />
                        <div className="space-y-0.5">
                          <span className={`text-[9px] font-black block leading-tight ${isActive ? "text-indigo-700 font-extrabold" : isUnlocked ? "text-slate-700" : "text-slate-455"}`}>
                            {r.type === "recruit" ? "訓練兵" :
                             r.type === "soldier" ? "突擊步兵" :
                             r.type === "commander" ? "前線營長" :
                             r.type === "regiment" ? "鋼鐵團長" :
                             r.type === "corps" ? "皇家軍長" : "皇上 👑"}
                          </span>
                          <span className="text-[7.5px] font-extrabold text-slate-400 block leading-none">
                            {r.rangeText} 已識
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>


          </div>
        )}




      </main>

      {/* ==================== EDIT CATEGORY MODAL OVERLAY ==================== */}
      {editingCategoryWord !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-6 shadow-2xl border border-slate-100 flex flex-col space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-50 pb-3">
              <span className="font-extrabold text-[15px] text-slate-800 flex items-center gap-1">
                🏷️ 更改詞語分類
              </span>
              <button
                onClick={() => setEditingCategoryWord(null)}
                className="p-1 px-2.5 bg-slate-50 border border-slate-200 text-slate-450 font-bold hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] text-indigo-600 font-extrabold uppercase">生字目標：</span>
              <div className="px-4 py-2 bg-indigo-50/50 rounded-2xl text-base font-black text-indigo-750 text-center border border-indigo-100/50">
                「 {editingCategoryWord} 」
              </div>
            </div>

            {/* Select existing categories or customize */}
            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-extrabold block">選擇一個分類：</span>
                <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto p-2 border border-slate-100 rounded-2xl bg-slate-50 scrollbar-thin">
                  <button
                    onClick={() => {
                      setNewCategoryName("未分類");
                    }}
                    className={`px-3 py-1 text-xs font-black rounded-lg border transition-all cursor-pointer ${
                      newCategoryName === "未分類" ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    🏷️ 未分類
                  </button>
                  {uniqueCategories.map((cat) => {
                    if (cat === "未分類") return null;
                    return (
                      <button
                        key={cat}
                        onClick={() => {
                          setNewCategoryName(cat);
                        }}
                        className={`px-3 py-1 text-xs font-black rounded-lg border transition-all cursor-pointer ${
                          newCategoryName === cat ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        🏷️ {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Type custom or new category */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-extrabold block">或 自訂全新分類：</span>
                <input
                  type="text"
                  placeholder="輸入全新分類名稱..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs font-bold bg-slate-50 border border-slate-250 rounded-xl outline-none focus:border-indigo-400 focus:bg-white"
                />
              </div>
            </div>

            {/* Action bottom confirmation */}
            <button
              onClick={() => {
                const finalCategory = newCategoryName.trim() || "未分類";
                setState((prev) => ({
                  ...prev,
                  words: prev.words.map((w) => {
                    if (w.word === editingCategoryWord) {
                      return {
                        ...w,
                        category: finalCategory,
                      };
                    }
                    return w;
                  }),
                }));
                triggerToast(`✅ 已更新「${editingCategoryWord}」分類為「${finalCategory}」！`);
                setEditingCategoryWord(null);
              }}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              🎉 確認更新生字分類
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal (系統與學習設定彈窗) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-100 space-y-4.5 relative max-h-[88vh] overflow-y-auto scrollbar-thin">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800">系統與學習設定</h3>
                  <p className="text-[10px] text-slate-400 font-bold">每日溫習提醒與語音選項</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Card 1: ⏰ 每日複習提醒 Daily Review Reminder */}
            <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-800">每日複習提醒</h4>
                    <p className="text-[10px] text-slate-500 font-bold">設定每日溫習提示時間</p>
                  </div>
                </div>

                {/* Toggle switch */}
                <button
                  onClick={() => handleToggleReminder(!reminderEnabled)}
                  className={`w-12 h-6.5 rounded-full transition-colors p-0.5 flex items-center cursor-pointer ${
                    reminderEnabled ? "bg-indigo-600 justify-end" : "bg-slate-300 justify-start"
                  }`}
                  aria-label="Toggle Reminder"
                >
                  <div className="w-5.5 h-5.5 rounded-full bg-white shadow-md transform transition-transform" />
                </button>
              </div>

              {reminderEnabled ? (
                <div className="space-y-3 pt-2 border-t border-slate-200/60">
                  {/* Time selector */}
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                    <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      提醒時間 (Time)：
                    </span>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => handleReminderTimeChange(e.target.value)}
                      className="px-2.5 py-1 bg-slate-50 border border-slate-250 rounded-lg text-xs font-black text-indigo-700 outline-none focus:border-indigo-500 cursor-pointer"
                    />
                  </div>

                  {/* Status indicator */}
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-slate-500">通知權限狀態：</span>
                    {notificationPermission === "granted" ? (
                      <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 border border-emerald-200">
                        <Check className="w-3 h-3" /> 已授權桌面通知
                      </span>
                    ) : (
                      <span className="text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 border border-amber-200">
                        <AlertCircle className="w-3 h-3" /> 應用內提醒模式
                      </span>
                    )}
                  </div>

                  {/* Action: Test Notification */}
                  <button
                    onClick={handleTestNotification}
                    className="w-full py-2 bg-white hover:bg-indigo-50/70 border border-indigo-200 text-indigo-700 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 cursor-pointer"
                  >
                    <BellRing className="w-3.5 h-3.5 text-indigo-500" />
                    發送測試通知 (Test Notification)
                  </button>

                  <p className="text-[10px] text-slate-500 font-medium leading-relaxed bg-white/70 p-2.5 rounded-xl border border-slate-150">
                    💡 每日到了 <span className="font-extrabold text-indigo-600">{reminderTime}</span>，系統將自動跳出溫馨提示，協助同學溫習中文詞語、保持連勝紀錄 🔥！
                  </p>
                </div>
              ) : (
                <div className="p-2.5 bg-white/60 rounded-xl border border-slate-150 text-[11px] text-slate-400 font-medium leading-relaxed">
                  開啟後，可於每天指定時間收到複習提示，培養定時學習好習慣。
                </div>
              )}
            </div>

            {/* Card 2: 🔊 語音與發音 (Voice Settings) */}
            <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-sky-100 text-sky-700 rounded-xl">
                    <Languages className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-800">預設發音語言</h4>
                    <p className="text-[10px] text-slate-500 font-bold">切換廣東話與普通話配音</p>
                  </div>
                </div>
                <button
                  onClick={toggleVoiceLanguage}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-extrabold text-indigo-600 hover:bg-indigo-50 transition-colors shadow-2xs cursor-pointer"
                >
                  {voiceLanguage === "cantonese" ? "廣東話 🇭🇰" : "普通話 🇨🇳"}
                </button>
              </div>
            </div>

            {/* Card 3: 📊 學習進度重設 (Data Management) */}
            <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-800">學習資料管理</h4>
                    <p className="text-[10px] text-slate-500 font-bold">目前共有 {words.length} 個詞語</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm("確定要重設所有詞語的學習狀態（變回待學習）嗎？自訂新增的詞語不會被刪除。")) {
                      setState((prev) => ({
                        ...prev,
                        words: prev.words.map((w) => ({ ...w, status: "new", streak: 0, stars: 0 })),
                        streak: 0,
                        stars: 0
                      }));
                      triggerToast("🔄 已成功重設所有生字學習進度");
                    }
                  }}
                  className="px-2.5 py-1 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-[11px] font-extrabold transition-colors cursor-pointer"
                >
                  重設進度
                </button>
              </div>
            </div>

            {/* Action close */}
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              完成設定
            </button>
          </div>
        </div>
      )}

      {/* Modular Bottom Navigation component */}
      <Navbar
        activeView={activeView}
        onViewChange={(view) => {
          setActiveView(view);
          setCardIndex(0); // auto reset revision index on shifts
        }}
        voiceLanguage={voiceLanguage}
        onVoiceLanguageToggle={toggleVoiceLanguage}
      />

    </div>
  );
}
