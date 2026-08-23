import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Google Gen AI securely on the server
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// Built-in JSON parser with higher limits for base64 images
app.use(express.json({ limit: "20mb" }));

// API endpoint for handwriting and text OCR using Gemini 3.5 Flash
app.post("/api/ocr", async (req, res): Promise<any> => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is not configured. Please add it in Settings > Secrets.",
      });
    }

    const { image, mimeType } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image base64 provided." });
    }

    // Prepare base64 data by stripping standard Data URL prefixes if present
    const base64Data = image.replace(/^data:image\/[a-z]+;base64,/, "");
    const resolvedMime = mimeType || "image/jpeg";

    const systemInstruction = `You are an exceptionally accurate traditional Chinese OCR engine specializing in Hong Kong primary school handwriting, notebooks, and vocabulary sheets.
      Your goal is to parse handwritten or printed list of Chinese characters/words, even in low-light, skewed angles, or written with faint pencils/pens.
      
      Instructions:
      1. Correctly recognize handwritten strokes.
      2. Group adjacent characters into meaningful 2-to-6 character vocabulary words/compositions (e.g. 金屬, 膨脹, 濕滑, 長洲太平清醮).
      3. Filter out single-character particles or full surrounding paragraphs unless they are specific isolated target words.
      4. Convert any identified simplified characters into their Traditional Chinese equivalents (used in Hong Kong).
      5. Strictly return a flat JSON array of strings representing the extracted words. E.g. ["金屬", "非金屬", "燃燒"].
      6. Do not include duplicate words.
      7. Return ONLY the JSON array. Do not wrap in markdown blocks like \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: resolvedMime,
          },
        },
        {
          text: "Extract all vocabulary and handwritten target terms from this image.",
        },
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const parsedText = response.text || "[]";
    let wordsArr: string[] = [];
    try {
      wordsArr = JSON.parse(parsedText);
    } catch (e) {
      // Fallback: parse using regex if Gemini wraps in markdown or fails direct JSON response
      const matched = parsedText.match(/\[.*?\]/s);
      if (matched) {
        wordsArr = JSON.parse(matched[0]);
      } else {
        // Fallback split
        wordsArr = parsedText
          .replace(/[\[\]"]/g, "")
          .split(",")
          .map((w) => w.trim())
          .filter((w) => w.length > 0);
      }
    }

    // Extra sanitation cleanup - verify they look like traditional CJK words of length >= 2
    const filteredWords = Array.from(new Set(wordsArr))
      .map((w) => w.replace(/[^\u3400-\u9FFF]/g, "").trim())
      .filter((w) => w.length >= 2 && w.length <= 15);

    return res.json({ words: filteredWords, raw: parsedText });
  } catch (err: any) {
    console.error("OCR Error in Server:", err);
    return res.status(500).json({
      error: err.message || "An error occurred while calling the Gemini API for OCR.",
    });
  }
});

// API endpoint for translating any Chinese word into standard Mandarin Pinyin
app.post("/api/pinyin", async (req, res): Promise<any> => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured.",
      });
    }

    const { word } = req.body;
    if (!word) {
      return res.status(400).json({ error: "No word provided." });
    }

    const systemInstruction = `You are a precise Traditional Chinese to Mandarin Pinyin converter. Given a Chinese word or phrase, convert it into standard Mandarin Pinyin with tone marks (e.g. "shān", "shǐ", "mǎ"). Put a single space between each character's Pinyin. Return ONLY the plain text Pinyin string itself, with absolutely no surrounding punctuation, quotes, markdown formatting, or explanation.
Example Input: "量度" -> Output: "liáng dù"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          text: `Translate this word into Mandarin Pinyin: "${word}"`,
        },
      ],
      config: {
        systemInstruction,
      },
    });

    const pinyin = (response.text || "").trim().toLowerCase();
    return res.json({ pinyin });
  } catch (err: any) {
    console.error("Pinyin translation error:", err);
    return res.status(500).json({
      error: err.message || "An error occurred while translating to Pinyin.",
    });
  }
});

// Offline dictionary of example sentences for Hong Kong children vocabulary
const OFFLINE_SENTENCES: Record<string, string> = {
  "金屬": "鐵、銅和鋁都是常見的金屬，可以用來製造大樓和車輛。",
  "非金屬": "塑膠和橡膠屬於非金屬，它們不具備金屬的特徵。",
  "刺傷": "我們在使用小剪刀或尖銳物體時，必須格外小心，以免刺傷手指。",
  "灼傷": "接觸熱源或高溫沸水時應戴上手套，否則很容易會造成皮膚灼傷。",
  "自然現象": "彩虹和閃電都是美麗的自然現象，是大自然神奇的禮物。",
  "水蒸氣": "水在受熱沸騰時，會轉化成肉眼看不見的水蒸氣升到空氣中。",
  "積聚": "天空中的烏雲不斷積聚，看來很快就要下一場大雨了。",
  "彩虹": "雨過天晴，天空中出現了一道色彩絢麗的彩虹。",
  "量度": "在進行科學實驗前，我們需要用溫度計先量度水的溫度。",
  "濕滑": "下雨天路面濕滑，大家走路和行車時都要特別小心。",
  "上端": "請把溫度計的上端懸掛在支架上，不要讓其碰到燒杯底部。",
  "霜凍": "寒冷的冬夜裡，草地上結了一層薄薄的霜凍。",
  "燃燒": "紙張在燃燒時會產生光和熱，這是常見的化學反應。",
  "防曬霜": "夏天去沙灘遊玩時別忘了塗抹防曬霜，避免精巧的皮膚被烈日曬傷。",
  "雷暴": "每當雷暴警告生效時，我們應該留在室內安全的地方，暫停戶外活動。",
  "阻隔": "雙層玻璃內含空氣層，能有效阻隔熱力的傳導與噪音。",
  "降雨": "氣象局預報今天會有降雨，出門記得要帶備雨傘。",
  "透氣": "這件運動衣是用特別透氣的材質特製，穿著起來十分舒適涼快。",
  "提醒": "媽媽常提醒我要按時做功課，養成良好的學習習慣。",
  "宣傳": "學校正在宣傳垃圾分類的好處，鼓勵同學們積極參與環保計劃。",
  "熱傳導": "鐵匙放在熱湯中很快變燙，這是因為發生了熱傳導作用。",
  "收縮": "固體和液體通常具有熱脹冷縮的特性，受冷時體積會收縮。",
  "膨脹": "空氣受熱後會膨脹並向上升，這就是熱氣球能夠飛上天空的原理。",
  "刻度線": "在量杯上畫有清晰的刻度線，能幫助我們準確測量水的體積。",
  "導熱體": "金屬是優良的導熱體，而木頭和塑膠則是熱的不良導體。",
  "皮膚": "洗手後塗一點潤膚膏，可以保護皮膚在乾燥的天氣裏不致龜裂。",
  "分辨": "我們要學會分辨有益之食物和垃圾食品，這樣才能保持身體健康。",
  "攝氏": "香港日常使用的溫度計，標示的多數是攝氏溫度。",
  "華氏": "某些國家在表示天氣溫度時，習慣使用華氏度作為溫標。",
  "保溫": "這個保溫瓶的隔熱效果非常好，能讓熱水在十二小時內保持溫暖。",
  "摩擦": "雙手互相摩擦會產生熱力，這是因摩擦力轉換為熱能的結果。",
  "塑膠": "為了保護自然環境，我們應該減少使用一次性塑膠用品。",
  "木": "這張精緻的書桌是用天然的紅木製成的，結實又美觀。",
  "發電": "科學家正在研究更多利用溫暖陽光與風力發電的清潔能源技術。",
  "經驗": "經過多次挫折與實踐，小明積累了豐富的科學探究經驗。",
  "太陽": "溫暖的太陽能為地球上所有的植物和動物提供所需的光與熱。",
  "節約能源": "隨手關掉不使用的電燈和電器，是人人都能做到的節約能源守則。",
  "炎熱": "在炎熱的酷暑午後，來一杯冰涼的西瓜汁感覺特別消暑。",
  "奶茶": "絲襪奶茶是香港非常具有代表性的地道飲品，茶香奶濃。",
  "波羅包": "剛出爐的菠蘿包外皮金黃酥脆，是茶餐廳裏極受歡迎的美食。",
  "地道美食": "長洲的芒果糯米糍和咖哩大魚蛋，都是備受遊客喜愛的香港地道美食。",
  "發泡膠": "發泡膠不易腐爛，對環境危害極大，我們應盡量減少使用。",
  "毛巾": "運動完畢後，用乾淨的毛巾擦拭額頭上的汗水，感覺十分舒爽。",
  "視線平視": "讀取溫度計時，視線必須與水銀柱的液面平視，才能得到準確的數值。",
  "長洲太平清醮": "長洲太平清醮是香港一年一度的傳統節慶，其中「搶包山」活動最為熱鬧喧騰。",
  "渣打香港馬拉松": "渣打香港馬拉松每年吸引無數長跑愛好者前來參與，場面非常壯觀。"
};

// API endpoint for generating Traditional Chinese children's example sentence for any vocabulary
app.post("/api/sentence", async (req, res): Promise<any> => {
  try {
    const { word } = req.body;
    if (!word) {
      return res.status(400).json({ error: "No word provided." });
    }

    // Check offline dictionary first for ultra-snappy feedback
    if (OFFLINE_SENTENCES[word]) {
      return res.json({ sentence: OFFLINE_SENTENCES[word] });
    }

    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is not configured.",
      });
    }

    const systemInstruction = `You are a professional Traditional Chinese primary school teacher in Hong Kong. 
Given a Chinese vocabulary word or phrase, generate exactly ONE educational, student-friendly, and grammatically perfect example sentence suitable for Hong Kong primary school children (around ages 6-12). 
Ensure the sentence has good context and explains or implements the word beautifully in a natural scenario.
Use Traditional Chinese characters (HK style). Keep the sentence around 15-40 characters.
Return ONLY the plain text sentence itself, with absolutely no surrounding punctuation, quotes, markdown formatting, or explanations.
Example Input: "溫暖" -> Output: "春天的陽光非常溫暖，照在身上舒服極了。"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          text: `為以下詞語創作一個適合小學生的傳統中文例句：「${word}」`,
        },
      ],
      config: {
        systemInstruction,
      },
    });

    const sentence = (response.text || "").trim().replace(/^"|"$/g, "");
    return res.json({ sentence });
  } catch (err: any) {
    console.error("Sentence generation error:", err);
    return res.status(500).json({
      error: err.message || "An error occurred while generating the example sentence.",
    });
  }
});

// In-memory cache for generated TTS audio to ensure instant replay with zero latency
const ttsAudioCache = new Map<string, string>(); // key: `${lang}:${word}` -> base64 Data URL

// Helper: Convert raw PCM (24kHz 16-bit Mono) into standard playable WAV format
function pcmToWav(pcmData: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmData]);
}

// API endpoint for studio-quality Text-to-Speech (especially solving iPhone/Safari Mandarin fallback)
app.post("/api/tts", async (req, res): Promise<any> => {
  try {
    const { word, lang = "putonghua" } = req.body;
    if (!word || typeof word !== "string") {
      return res.status(400).json({ error: "No word provided." });
    }

    const trimmedWord = word.trim();
    const cacheKey = `${lang}:${trimmedWord}`;

    if (ttsAudioCache.has(cacheKey)) {
      return res.json({ audio: ttsAudioCache.get(cacheKey), cached: true });
    }

    if (!ai) {
      return res.status(200).json({ fallback: true, message: "AI not configured, fallback to client voice" });
    }

    // Prepare language prompt for Gemini TTS
    const promptText = lang === "putonghua" 
      ? `请用标准清晰的普通话读出词语：${trimmedWord}`
      : `请用标准粤语广州话朗读词语：${trimmedWord}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: promptText }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            // 'Kore' delivers exceptionally clear, natural standard pronunciation for Chinese
            prebuiltVoiceConfig: { voiceName: "Kore" },
          },
        },
      },
    });

    const candidatePart = response.candidates?.[0]?.content?.parts?.[0];
    const rawPcmBase64 = candidatePart?.inlineData?.data;

    if (rawPcmBase64) {
      const pcmBuffer = Buffer.from(rawPcmBase64, "base64");
      const wavBuffer = pcmToWav(pcmBuffer, 24000, 1, 16);
      const audioDataUrl = `data:audio/wav;base64,${wavBuffer.toString("base64")}`;

      // Store in memory cache (cap size to 500 items)
      if (ttsAudioCache.size > 500) {
        const firstKey = ttsAudioCache.keys().next().value;
        if (firstKey) ttsAudioCache.delete(firstKey);
      }
      ttsAudioCache.set(cacheKey, audioDataUrl);

      return res.json({ audio: audioDataUrl, cached: false });
    }

    return res.status(200).json({ fallback: true, message: "No audio generated, fallback to client voice" });
  } catch (err: any) {
    console.warn("TTS Generation warning (will fallback to client speech):", err.message || err);
    return res.status(200).json({ fallback: true, error: err.message });
  }
});

// Configure Vite integration for development, standard static serving for production
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HK Flashcards Server] running on http://localhost:${PORT}`);
  });
}

start();
