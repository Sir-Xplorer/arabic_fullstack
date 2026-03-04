
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AIResponse, ExtractedVocab } from "../types";

export const getLinguisticInsight = async (arabic: string, english: string): Promise<AIResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide a brief linguistic insight for the Arabic word/phrase "${arabic}" (English: "${english}"). Include a short example sentence in Arabic and its English translation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insight: {
              type: Type.STRING,
              description: "A brief grammatical or cultural note about the word.",
            },
            exampleArabic: {
              type: Type.STRING,
              description: "A short example sentence in Arabic.",
            },
            exampleEnglish: {
              type: Type.STRING,
              description: "The English translation of the example sentence.",
            },
          },
          required: ["insight", "exampleArabic", "exampleEnglish"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return result as AIResponse;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const extractVocabFromFile = async (base64Data: string, mimeType: string): Promise<ExtractedVocab[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        },
        {
          text: "Extract all Arabic vocabulary words and their corresponding English meanings from this document. If it's a list or a text, identify key terms. Return a list of objects with 'arabic' and 'english' keys.",
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              arabic: { type: Type.STRING },
              english: { type: Type.STRING },
            },
            required: ["arabic", "english"],
          },
        },
      },
    });

    return JSON.parse(response.text || "[]") as ExtractedVocab[];
  } catch (error) {
    console.error("Extraction Error:", error);
    throw error;
  }
};

export const getArabicAudio = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly in Arabic: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        // Removed thinkingConfig as it's not supported by the TTS model
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const candidate = response.candidates?.[0];
    if (!candidate?.content?.parts) {
      throw new Error("No response candidates or parts returned from TTS model.");
    }

    // Iterate through parts to find the audio data (do not assume it's the first part)
    for (const part of candidate.content.parts) {
      if (part.inlineData?.data) {
        return part.inlineData.data;
      }
    }

    // Check if there's a text part which might contain an error or rejection message
    const errorText = candidate.content.parts.find(p => p.text)?.text;
    if (errorText) {
      throw new Error(`TTS generation failed: ${errorText}`);
    }

    throw new Error("No audio data found in the model response.");
  } catch (error) {
    console.error("TTS Error:", error);
    throw error;
  }
};
