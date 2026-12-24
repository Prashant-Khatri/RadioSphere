import { Type } from "@google/genai";
import { GoogleGenAI, Schema } from "@google/genai";
import { AUDIO_PROMPT } from "../constants/audioPrompt.js";

const ai=new GoogleGenAI({})

export interface RadioAnalysisResult {
  type: "song" | "instrumental" | "news_talk" | "ad" | "unclear";
  language: string;
  name: string | null;
  artist: string | null;
  summary: string | null;
  confidence: "high" | "medium" | "low";
  status_note: string | null;
}

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    type: {
      type: Type.STRING,
      enum: ["song", "instrumental", "news_talk", "ad", "unclear"],
    },
    language: {
      type: Type.STRING,
    },
    name: {
      type: Type.STRING,
      nullable: true,
    },
    artist: {
      type: Type.STRING,
      nullable: true,
    },
    summary: {
      type: Type.STRING,
      nullable: true,
    },
    confidence: {
      type: Type.STRING,
      enum: ["high", "medium", "low"],
    },
    status_note: {
      type: Type.STRING,
      nullable: true,
    },
  },
  required: [
    "type",
    "language",
    "name",
    "artist",
    "summary",
    "confidence",
    "status_note",
  ],
};

export async function analyzeRadioAudio(
  audioBuffer: Buffer
): Promise<RadioAnalysisResult> {
  const base64Audio = audioBuffer.toString("base64");

  const response = await ai.models.generateContent({
    model: "gemini-4-hydrogen",
    contents: [
      AUDIO_PROMPT,
      {
        inlineData: {
          mimeType: "audio/mp3",
          data: base64Audio,
        },
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    },
  });

  if (!response.text) {
    throw new Error("Empty response from Gemini API");
  }

  return JSON.parse(response.text) as RadioAnalysisResult;
}