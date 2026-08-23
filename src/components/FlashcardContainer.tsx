import React, { useState, useEffect, useRef } from "react";
import { Volume2, RotateCw, ChevronLeft, ChevronRight, Shuffle, Check, AlertCircle, Trash2, Languages, Sparkles, PencilLine, X, Play, Pause, Zap, Settings, Lightbulb } from "lucide-react";
import { WordItem, ChallengeMode, DeckOrder, CardStatus, LanguageType } from "../types";
import { speakWord, prefetchTTS } from "../utils";
import { DictationCanvas } from "./DictationCanvas";

// Offline cache for instant Mandarin Pinyin lookup on starter vocabulary words
const OFFLINE_PINYIN: Record<string, string> = {
  "金屬": "jīn shǔ",
  "非金屬": "fēi jīn shǔ",
  "刺傷": "cì shāng",
  "灼傷": "zhuó shāng",
  "自然現象": "zì rán xiàn xiàng",
  "水蒸氣": "shuǐ zhēng qì",
  "積聚": "jī jù",
  "彩虹": "cǎi hóng",
  "量度": "liáng dù",
  "濕滑": "shī huá",
  "上端": "shàng duān",
  "霜凍": "shuāng dòng",
  "燃燒": "rán shāo",
  "防曬霜": "fáng shài shuāng",
  "雷暴": "léi bào",
  "阻隔": "zǔ gé",
  "降雨": "jiàng yǔ",
  "透氣": "tòu qì",
  "提醒": "tí xǐng",
  "宣傳": "xuān chuán",
  "熱傳導": "rè chuán dǎo",
  "收縮": "shōu suō",
  "膨脹": "péng zhàng",
  "刻度線": "kè dù xiàn",
  "導熱體": "dǎo rè tǐ",
  "皮膚": "pí fū",
  "分辨": "fēn biàn",
  "攝氏": "shè shì",
  "華氏": "huá shì",
  "保溫": "bǎo wēn",
  "摩擦": "mó cā",
  "塑膠": "sù jiāo",
  "木": "mù",
  "廿四味": "niàn sì wèi",
  "菊花茶": "jú huā chá",
  "發電": "fā diàn",
  "經驗": "jīng yàn",
  "飲涼茶": "yǐn liáng chá",
  "涼枕": "liáng zhěn",
  "涼蓆": "liáng xí",
  "電力": "diàn lì",
  "鋁箔紙": "lǚ bó zhǐ",
  "太陽": "tài yáng",
  "節約能源": "jié yuē néng yuán",
  "炎熱": "yán rè",
  "奶茶": "nǎi chá",
  "波羅包": "bō luó bāo",
  "地道美食": "dì dào měi shí",
  "發泡膠": "fā pào jiāo",
  "毛巾": "máo jīn",
  "視線平視": "shì xiàn píng shì",
  "長洲太平清醮": "cháng zhōu tài píng qīng jiào",
  "渣打香港馬拉松": "zhā dǎ xiāng gǎng mǎ lā sōng"
};

const pinyinCache: Record<string, string> = { ...OFFLINE_PINYIN };
const sentenceCache: Record<string, string> = {};

interface FlashcardContainerProps {
  wordItem: WordItem | null;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onMarkStatus: (status: CardStatus) => void;
  onDelete: (word: string) => void;
  voiceLanguage: LanguageType;
  onLanguageToggle: () => void;
  challengeMode: ChallengeMode;
  triggerToast: (msg: string) => void;
}

export const FlashcardContainer: React.FC<FlashcardContainerProps> = ({
  wordItem,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  onRandom,
  onMarkStatus,
  onDelete,
  voiceLanguage,
  onLanguageToggle,
  challengeMode,
  triggerToast,
}) => {
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [backTab, setBackTab] = useState<"dictation" | "challenge">("dictation");

  // Mandarin Pinyin states for the click-to-reveal capability
  const [pinyin, setPinyin] = useState<string>("");
  const [loadingPinyin, setLoadingPinyin] = useState<boolean>(false);
  const [showPinyin, setShowPinyin] = useState<boolean>(false);

  // ⚡ 閃卡播放模式 (Rapid Flash Autoplay) session states
  const [isFlashMode, setIsFlashMode] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [flashSpeed, setFlashSpeed] = useState<number>(1000); // 1000ms = 1.0 second by default

  // Example sentence states
  const [exampleSentence, setExampleSentence] = useState<string>("");
  const [loadingSentence, setLoadingSentence] = useState<boolean>(false);
  const [showSentence, setShowSentence] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const clearIntervalTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Playback engine
  useEffect(() => {
    if (isFlashMode && isPlaying && totalCount > 0) {
      timerRef.current = setInterval(() => {
        onNext();
      }, flashSpeed);
    } else {
      clearIntervalTimer();
    }

    return () => clearIntervalTimer();
  }, [isPlaying, isFlashMode, flashSpeed, onNext, totalCount]);

  // Clean up if flash mode turns off
  useEffect(() => {
    if (!isFlashMode) {
      setIsPlaying(false);
      clearIntervalTimer();
    }
  }, [isFlashMode]);

  // Speak word automatically upon card change during active playing
  useEffect(() => {
    if (isFlashMode && isPlaying && wordItem) {
      speakWord(wordItem.word, voiceLanguage);
    }
  }, [wordItem, isPlaying, isFlashMode, voiceLanguage]);

  useEffect(() => {
    setShowPinyin(false);
    setPinyin("");
    setShowSentence(false);
    setExampleSentence("");
    if (!wordItem) return;
    
    const targetWord = wordItem.word;
    if (pinyinCache[targetWord]) {
      setPinyin(pinyinCache[targetWord]);
    } else {
      setPinyin("");
    }

    if (sentenceCache[targetWord]) {
      setExampleSentence(sentenceCache[targetWord]);
    } else {
      setExampleSentence("");
    }

    // Prefetch audio in background for instant playback on mobile/iPhone
    prefetchTTS(targetWord, voiceLanguage);
    if (voiceLanguage !== "putonghua") {
      prefetchTTS(targetWord, "putonghua");
    }
  }, [wordItem, voiceLanguage]);

  const handleToggleSentence = async (e: React.MouseEvent) => {
    e.stopPropagation(); // crucial to prevent flipping the card!
    if (showSentence) {
      setShowSentence(false);
      return;
    }

    if (!wordItem) return;
    const targetWord = wordItem.word;

    if (sentenceCache[targetWord]) {
      setExampleSentence(sentenceCache[targetWord]);
      setShowSentence(true);
      return;
    }

    setLoadingSentence(true);
    try {
      const response = await fetch("/api/sentence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ word: targetWord }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.sentence) {
          sentenceCache[targetWord] = data.sentence;
          setExampleSentence(data.sentence);
          setShowSentence(true);
        } else {
          setExampleSentence("暫時未能生成此詞語的例句。");
          setShowSentence(true);
        }
      } else {
        setExampleSentence("獲取例句失敗，請稍候再試。");
        setShowSentence(true);
      }
    } catch (err) {
      console.error(err);
      setExampleSentence("獲取例句時發生錯誤。");
      setShowSentence(true);
    } finally {
      setLoadingSentence(false);
    }
  };

  const handleTogglePinyin = async (e: React.MouseEvent) => {
    e.stopPropagation(); // crucial to prevent flipping the card!
    if (showPinyin) {
      setShowPinyin(false);
      return;
    }

    if (!wordItem) return;
    const targetWord = wordItem.word;

    if (pinyinCache[targetWord]) {
      setPinyin(pinyinCache[targetWord]);
      setShowPinyin(true);
      return;
    }

    // Otherwise, fetch from API securely via backend Gemini client
    setLoadingPinyin(true);
    try {
      const response = await fetch("/api/pinyin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ word: targetWord }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.pinyin) {
          pinyinCache[targetWord] = data.pinyin;
          setPinyin(data.pinyin);
          setShowPinyin(true);
        } else {
          setPinyin("暫時無法拼音");
          setShowPinyin(true);
        }
      } else {
        setPinyin("獲取拼音失敗");
        setShowPinyin(true);
      }
    } catch (err) {
      console.error(err);
      setPinyin("獲取失敗");
      setShowPinyin(true);
    } finally {
      setLoadingPinyin(false);
    }
  };

  if (!wordItem) {
    return (
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-center text-slate-500 my-4">
        <p className="font-bold text-lg mb-2">清單目前沒有符合的詞語 📚</p>
        <p className="text-xs text-slate-400">
          您可以嘗試新增詞語，或修改篩選器、清除搜尋關鍵字。
        </p>
      </div>
    );
  }

  const { word, status } = wordItem;

  // Determine actual Challenge task
  const getChallengeTitleAndHtml = (): { title: string; desc: string; tip: string } => {
    let mode = challengeMode;
    if (mode === "mixed") {
      const sum = word.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const modes: ChallengeMode[] = ["reading", "meaning", "sentence"];
      mode = modes[sum % 3];
    }

    switch (mode) {
      case "reading":
        return {
          title: "🔊 語音朗讀",
          desc: `請大聲讀出「<strong class="text-indigo-600">${word}</strong>」兩次，並細心咬字。`,
          tip: "💡 小建議：注意聲調及發音，確認無誤後即可標記已識。",
        };
      case "meaning":
        return {
          title: "💭 詞意解釋",
          desc: `試講出「<strong class="text-amber-600">${word}</strong>」的意思，或講述您在哪裡看過這個詞。`,
          tip: "💡 小建議：能解釋其大意，即使有少許口誤，也算挑戰成功！",
        };
      case "sentence":
        return {
          title: "✍️ 造句挑戰",
          desc: `請用「<strong class="text-emerald-600">${word}</strong>」講一句通順且合乎邏輯的完整句子。`,
          tip: "💡 小建議：造句越生動，記憶越深刻。例如：「彩虹：天晴時天空掛起了彩虹。」",
        };
      default:
        return {
          title: "🎯 認讀任務",
          desc: `大聲認讀「${word}」詞語。`,
          tip: "💡 提示：建議 讀音 → 講意思 → 嘗試造句。",
        };
    }
  };

  const challenge = getChallengeTitleAndHtml();

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation(); // prevent flipping the card
    speakWord(word, voiceLanguage);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleMark = (statusValue: CardStatus) => {
    setIsFlipped(false); // Reset card rotation for next card
    onMarkStatus(statusValue);
  };

  // Safe classes for status tags
  const getStatusBadge = () => {
    switch (status) {
      case "known":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "review":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
    }
  };

  const getStatusLabelText = () => {
    switch (status) {
      case "known":
        return "🌟 已熟練";
      case "review":
        return "📝 待溫習";
      default:
        return "🌱 新學習";
    }
  };

  return (
    <div className="mx-auto w-full max-w-sm">
      {/* 3D Flip Card Shell - height adjusted slightly for dictation squares */}
      <div 
        className={`w-full aspect-[4/5] min-h-[440px] flash-stage group transition-transform duration-200 ${
          isFlashMode ? "cursor-default" : "cursor-pointer active:scale-[0.99]"
        }`}
        onClick={isFlashMode ? undefined : handleFlip}
      >
        <div className={`w-full h-full relative transition-transform duration-500 ease-out preserve-3d ${isFlipped ? "rotate-y-180" : ""}`}>
          
          {/* FRONT FACE */}
          <div className={`absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-b from-white to-slate-50 border border-slate-100 p-6 flex flex-col justify-between shadow-xl card-face ${
            isFlipped ? "pointer-events-none z-0" : "pointer-events-auto z-10"
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold px-3 py-1 bg-slate-100 text-slate-500 rounded-full">
                {currentIndex + 1} / {totalCount}
              </span>
              <span className={`text-xs font-extrabold px-3 py-1 rounded-full border ${getStatusBadge()}`}>
                {getStatusLabelText()}
              </span>
            </div>

            {/* Word core container */}
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <h2 className="text-5xl sm:text-6xl font-black text-slate-800 tracking-wider font-sans mb-3 select-none animate-fade-in">
                {word}
              </h2>
              
              {/* Audio feedback and Click-to-Reveal Mandarin Pinyin */}
              <div 
                className="flex items-center gap-3 mt-4"
                onClick={(e) => e.stopPropagation()} // Stop click from flipping the card
              >
                <button 
                  onClick={handleSpeak}
                  className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 active:scale-90 p-3.5 rounded-full transition-all duration-200 flex items-center justify-center shadow-sm cursor-pointer"
                  title="朗讀詞語"
                >
                  <Volume2 className="w-5.5 h-5.5" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePinyin}
                  disabled={loadingPinyin}
                  className={`px-4 py-2.5 rounded-full border text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-sm ${
                    showPinyin
                      ? "bg-amber-500 text-white border-amber-600 font-sans shadow-amber-100"
                      : "bg-white text-slate-600 border-slate-200 hover:text-indigo-600 hover:border-indigo-200"
                  }`}
                  title="查看普通話拼音"
                >
                  <span className="text-sm">🇨🇳</span>
                  {loadingPinyin ? (
                    <span className="inline-block animate-pulse">正在載入...</span>
                  ) : showPinyin ? (
                    <span className="font-mono tracking-wide text-sm font-black">{pinyin}</span>
                  ) : (
                    <span>點選查看普通話拼音</span>
                  )}
                </button>
              </div>
            </div>

            {/* Helper tips */}
            <div className="text-xs text-slate-400 bg-slate-100/50 p-3 rounded-2xl leading-relaxed text-center font-medium">
              {isFlashMode ? "💡 閃卡播放模式已啟動，詞語會自動切換及朗讀其發音。" : "💡 自主發音認讀後，點擊翻轉卡片即可進行「實戰默寫」或「查看挑戰」。"}
            </div>
          </div>

          {/* BACK FACE */}
          <div className={`absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-b from-blue-50/10 via-white to-indigo-50/10 border border-slate-200 p-5 flex flex-col justify-between shadow-xl card-face card-back overflow-hidden ${
            isFlipped ? "pointer-events-auto z-10" : "pointer-events-none z-0"
          }`}>
            
            {/* Header with Switcher Tabs */}
            <div 
              className="flex items-center justify-between border-b border-slate-100 pb-2.5"
              onClick={(e) => e.stopPropagation()} // Stop flip event!
            >
              <div className="flex bg-slate-100 p-0.5 rounded-xl">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBackTab("dictation");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition-all ${
                    backTab === "dictation"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <PencilLine className="w-3.5 h-3.5" />
                  <span>實戰默寫</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setBackTab("challenge");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1 transition-all ${
                    backTab === "challenge"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>綜合挑戰</span>
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                }}
                className="text-[10px] font-black uppercase tracking-widest bg-blue-50 hover:bg-blue-100 text-blue-600 px-2.5 py-1 rounded-lg border border-blue-200/50 flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-2xs"
              >
                <span>反轉面 ↩️</span>
              </button>
            </div>

            {/* Content Switcher depending on backTab */}
            <div 
              className="flex-1 flex flex-col justify-center my-1 overflow-y-auto"
              onClick={(e) => e.stopPropagation()} // Draw movements mustn't bubble and trigger card flipping!
            >
              {backTab === "dictation" ? (
                <div className="space-y-1">
                  <DictationCanvas word={word} />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center px-2 py-3">
                  <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-full mb-2.5 self-center shadow-xs">
                    {challenge.title}
                  </span>
                  
                  <div 
                    className="text-base font-bold text-slate-700 text-center leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: challenge.desc }}
                  />
                  <p className="text-[10px] text-slate-450 font-medium text-center mt-2.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 w-full">
                    {challenge.tip}
                  </p>

                  {/* 💡 例句選項元件 (Example sentence option) */}
                  <div className="mt-3.5 w-full space-y-2">
                    <button
                      type="button"
                      onClick={handleToggleSentence}
                      disabled={loadingSentence}
                      className={`w-full py-2.5 px-4 rounded-xl border text-xs font-extrabold transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 shadow-xs ${
                        showSentence
                          ? "bg-emerald-500 text-white border-emerald-600 shadow-emerald-100"
                          : "bg-white text-slate-700 border-slate-200 hover:text-indigo-600 hover:border-indigo-200"
                      }`}
                    >
                      <Lightbulb className={`w-3.5 h-3.5 ${showSentence ? "fill-current text-white animate-pulse" : "text-amber-500"}`} />
                      {loadingSentence ? (
                        <span className="animate-pulse">正在精選優美例句...</span>
                      ) : showSentence ? (
                        <span>隱藏參考例句</span>
                      ) : (
                        <span>💡 參考例句 (AI 精選輔助)</span>
                      )}
                    </button>

                    {showSentence && exampleSentence && (
                      <div className="bg-emerald-50/70 border border-emerald-100/50 p-3 rounded-2xl text-left text-xs text-slate-750 font-bold leading-relaxed shadow-3xs animate-fade-in">
                        <span className="text-emerald-600 font-extrabold mr-1">例句：</span>
                        {exampleSentence}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Action suggestions / footer inside card back */}
            <div className="text-slate-400 text-[10px] bg-slate-100/60 p-2.5 rounded-2xl leading-normal text-center font-semibold">
              ⭐ 默寫訣竅：點選「<strong>顯現提示</strong>」可看文字底圖；完成後請按下方「我識」或「再溫」！
            </div>
          </div>

        </div>
      </div>

      <p className="text-center text-[11px] text-slate-400 font-bold mt-3.5 flex items-center justify-center gap-1.5 select-none">
        <span className={`inline-block w-1.5 h-1.5 rounded-full ${isFlashMode ? "bg-amber-400 animate-ping" : "bg-indigo-400"}`}></span>
        {isFlashMode ? "⚡ 自動閃卡播放中 ‧ 點按下方暫停" : "左右滑動卡片切換 ‧ 點按卡片中央翻面"}
      </p>

      {/* ⚡ 閃卡播放模式 (Rapid Flash Autoplay) Control Center Box */}
      <div className="mt-4 p-4 bg-gradient-to-r from-slate-50 to-slate-100 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className={`w-4 h-4 ${isFlashMode ? "text-amber-500 fill-amber-500 animate-bounce" : "text-slate-450"}`} />
            <span className="font-extrabold text-xs text-slate-705">自動閃卡播放功能</span>
          </div>
          {/* Toggle Switch */}
          <button
            type="button"
            onClick={() => {
              const newMode = !isFlashMode;
              setIsFlashMode(newMode);
              setIsPlaying(false);
              setIsFlipped(false); // Force card face-up when toggle is touched
              triggerToast(newMode ? "⚡ 已開啟自動閃卡播放功能！" : "🔌 已恢復普通手動溫習模式！");
            }}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isFlashMode ? 'bg-amber-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                isFlashMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {isFlashMode && (
          <div className="space-y-3 pt-2.5 border-t border-slate-200/60 animate-fade-in text-left">
            {/* Speed selection */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5 text-slate-400 animate-spin-slow" />
                選擇閃卡秒速 (每秒更替)：
              </span>
              <div className="grid grid-cols-4 gap-1 bg-slate-200/50 p-0.5 rounded-xl border border-slate-200/30">
                {[
                  { id: 1500, label: "1.5 秒" },
                  { id: 1000, label: "1.0 秒" },
                  { id: 800, label: "0.8 秒" },
                  { id: 500, label: "0.5 秒" },
                ].map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setFlashSpeed(sp.id);
                      triggerToast(`⏱️ 播放速度：每 ${sp.label}`);
                    }}
                    className={`py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                      flashSpeed === sp.id
                        ? "bg-amber-550 text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Play controls */}
            <div className="flex gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(!isPlaying);
                }}
                className={`flex-1 py-3 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer ${
                  isPlaying
                    ? "bg-slate-900 text-white hover:bg-slate-850"
                    : "bg-amber-555 text-white hover:bg-amber-600 shadow-amber-100"
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-white text-white" />
                    <span>暫停播放 (Pause)</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white text-white" />
                    <span>開始自動閃卡 (Start)</span>
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  onRandom();
                  triggerToast("🔄 已隨機抽換詞語！");
                }}
                className="px-4.5 rounded-xl border border-slate-250 text-slate-600 bg-white hover:bg-slate-50 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                title="隨機抽換詞語"
              >
                <Shuffle className="w-4 h-4 text-slate-500" />
                <span>隨機</span>
              </button>
            </div>

            {/* TTS Pronunciation Swapper when Flash Mode is ON */}
            <div className="flex items-center justify-between pt-2 border-t border-dashed border-slate-200">
              <span className="text-[10px] text-slate-400 font-extrabold flex items-center gap-1">
                <Languages className="w-3.5 h-3.5" />
                自動朗讀語音：
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onLanguageToggle();
                }}
                className="text-[10px] font-extrabold bg-white text-slate-700 py-1 px-2.5 rounded-lg border border-slate-250 flex items-center gap-1 select-none cursor-pointer hover:bg-slate-50 transition-all active:scale-95"
              >
                <span>{voiceLanguage === "cantonese" ? "廣東話" : "普通話"}</span>
                <span className="text-[9px] text-[#3182f6]">切換 🔊</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* QUICK ACTIONS PANEL */}
      {!isFlashMode && (
        <div className="grid grid-cols-4 gap-2 mt-5">
          <button
            type="button"
            onClick={onPrev}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-slate-100 shadow-sm text-slate-600 hover:bg-slate-50 active:scale-95 transition-all text-xs font-bold cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 mb-1 text-slate-500" />
            上張
          </button>

          <button
            type="button"
            onClick={() => setIsFlipped(!isFlipped)}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-indigo-50 border border-indigo-100 shadow-sm text-indigo-700 hover:bg-indigo-100 active:scale-95 transition-all text-xs font-extrabold cursor-pointer"
          >
            <RotateCw className="w-5 h-5 mb-1 text-indigo-600 animate-spin-slow" />
            翻卡
          </button>

          <button
            type="button"
            onClick={onNext}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-slate-100 shadow-sm text-slate-600 hover:bg-slate-50 active:scale-95 transition-all text-xs font-bold cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 mb-1 text-slate-500" />
            下張
          </button>

          <button
            type="button"
            onClick={onRandom}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-white border border-slate-100 shadow-sm text-slate-600 hover:bg-slate-50 active:scale-95 transition-all text-xs font-bold cursor-pointer"
          >
            <Shuffle className="w-5 h-5 mb-1 text-slate-500" />
            抽卡
          </button>

          {/* TTS Pronunciation Swapper */}
          <button
            type="button"
            onClick={onLanguageToggle}
            className="col-span-2 flex items-center justify-center gap-1.5 py-3.5 px-3 rounded-xl bg-slate-100/80 text-slate-700 hover:bg-slate-200/80 active:scale-95 transition-all text-xs font-extrabold border border-slate-200 cursor-pointer"
          >
            <Languages className="w-4 h-4 text-indigo-500" />
            語音：{voiceLanguage === "cantonese" ? "廣東話" : "普通話"}
          </button>

          <button
            type="button"
            onClick={() => handleMark("review")}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-amber-50 border border-amber-200/60 shadow-sm text-amber-700 hover:bg-amber-100 active:scale-95 transition-all text-[11px] font-extrabold cursor-pointer"
          >
            <AlertCircle className="w-5 h-5 mb-0.5 text-amber-600" />
            再溫
          </button>

          <button
            type="button"
            onClick={() => handleMark("known")}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-emerald-500 border border-emerald-600 shadow-md shadow-emerald-100 text-white hover:bg-emerald-600 active:scale-95 transition-all text-[11px] font-extrabold cursor-pointer"
          >
            <Check className="w-5 h-5 mb-0.5 text-white" />
            我識
          </button>

          {/* Delete current word inside revision */}
          <button
            type="button"
            onClick={() => onDelete(word)}
            className="col-span-4 mt-2 py-2.5 px-3 rounded-xl text-xs font-bold text-rose-500 border border-dashed border-rose-200/60 hover:bg-rose-50 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            將此詞語從名單中永久刪除
          </button>
        </div>
      )}
    </div>
  );
};
