
import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";
import { AnalysisResult, Sermon, Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Robust helper to extract and parse JSON from AI response text.
 * Handles markdown code blocks and potential trailing/leading text.
 */
function parseJsonResponse<T>(text: string, defaultValue: T): T {
  if (!text) return defaultValue;
  
  let cleanText = text.trim();
  
  // Strip Markdown JSON blocks if the model wrapped the output
  if (cleanText.includes('```')) {
    const matches = cleanText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (matches && matches[1]) {
      cleanText = matches[1].trim();
    }
  }

  try {
    return JSON.parse(cleanText) as T;
  } catch (e) {
    try {
      // Fallback: search for the first '{' and last '}'
      const firstBrace = cleanText.indexOf('{');
      const lastBrace = cleanText.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1) {
        const jsonCandidate = cleanText.substring(firstBrace, lastBrace + 1);
        return JSON.parse(jsonCandidate) as T;
      }
    } catch (innerError) {
      console.error("JSON Extraction failed. Error:", innerError, "Input text sample:", text.substring(0, 100));
    }
    return defaultValue;
  }
}

/**
 * Helper to retry API calls on 429 (Quota) errors with exponential backoff
 */
async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 3000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isQuotaError = 
      error.message?.includes('429') || 
      error.message?.includes('quota') || 
      error.message?.includes('Rate limit');
      
    if (retries > 0 && isQuotaError) {
      console.warn(`API Rate limit reached. Retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export const analyzeTeachings = async (topic: string, language: Language): Promise<AnalysisResult> => {
  return withRetry(async () => {
    // Enhanced prompt with strict warnings about JSON keys and language consistency
    const prompt = `You are a world-class Biblical scholar and linguist. Analyze in depth the words and teachings of Jesus in the New Testament about the topic: "${topic}". 
    
    CRITICAL INSTRUCTIONS:
    1. Every string VALUE in the JSON must be strictly in ${language.name} (${language.nativeName}).
    2. THE JSON KEYS (e.g., "topic", "coreMessage", "verses") MUST REMAIN IN ENGLISH EXACTLY AS DEFINED BELOW. DO NOT TRANSLATE THE KEYS.
    3. Ensure the JSON is valid and well-formatted.
    
    Structure:
    {
      "topic": "The topic translated into ${language.name}",
      "coreMessage": "Core teaching in ${language.name}",
      "theologicalInsights": ["Insight 1 in ${language.name}", "Insight 2 in ${language.name}", "Insight 3 in ${language.name}"],
      "verses": [
        {
          "reference": "Book Chapter:Verse (standard format)",
          "text": "Scripture text in ${language.name}",
          "context": "Contextual explanation in ${language.name}"
        }
      ],
      "wordStudy": {
        "greekTerm": "The Greek word (script + transliteration)",
        "greekMeaning": "Meaning in ${language.name}",
        "hebrewTerm": "The Hebrew/Aramaic word (script + transliteration)",
        "hebrewMeaning": "Meaning in ${language.name}",
        "biblicalContext": "Detailed synthesis in ${language.name}"
      },
      "practicalGuide": ["Step 1 in ${language.name}", "Step 2 in ${language.name}", "Step 3 in ${language.name}"]
    }`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text;
    if (!text) throw new Error("Received empty response from the Biblical Analysis engine.");
    
    const result = parseJsonResponse<AnalysisResult | null>(text, null);
    if (!result || !result.topic) {
      throw new Error("The analysis could not be parsed correctly. Please try a different topic or try again in a moment.");
    }
    return result;
  });
};

export const findSermons = async (topic: string, language: Language): Promise<{ sermons: Sermon[], sources: any[] }> => {
  return withRetry(async () => {
    const searchPrompt = `Search the web using Google Search for sermons or teachings about Jesus' perspective on "${topic}". Focus on resources that are highly theological or useful for discipleship. Prefer resources associated with ${language.name} speaking ministries if possible.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const searchResultText = response.text || "No direct text results, using grounding metadata.";
    
    const extractionPrompt = `Extract up to 5 relevant sermons/resources from the text below. 
    MANDATORY: 
    1. Translate 'title', 'speaker', 'description', and 'platform' into ${language.name} (${language.nativeName}).
    2. KEEP JSON KEYS IN ENGLISH: "title", "speaker", "description", "url", "platform".
    
    DATA:
    ${searchResultText}`;
    
    const extractionResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: extractionPrompt,
      config: { 
        responseMimeType: "application/json",
      }
    });

    const sermons = parseJsonResponse<Sermon[]>(extractionResponse.text || '[]', []);
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return { sermons, sources };
  });
};

export const speakText = async (text: string, language: Language): Promise<Uint8Array> => {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this scripture analysis clearly in ${language.name}: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio voice data could be generated for this language.");
    
    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  });
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
