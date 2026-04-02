
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeFace(imageBase64: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64,
          },
        },
        {
          text: "Analyze this human face and provide a very detailed unique textual description (descriptor) for identification purposes. Focus on bone structure, eye shape, nose bridge, chin shape, and permanent unique features. Do not describe lighting or background. Just return the core identification characteristics in 3-4 sentences."
        }
      ]
    }
  });

  return response.text || "";
}

export async function verifyFace(currentImageBase64: string, storedDescriptor: string): Promise<boolean> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: currentImageBase64,
          },
        },
        {
          text: `A person is trying to clock in. Below is their stored facial descriptor:
          "${storedDescriptor}"
          Compare this image with the description. Is this the same person? 
          Return ONLY a JSON object with a 'match' boolean property and a 'confidence' number (0-1).`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          match: { type: Type.BOOLEAN },
          confidence: { type: Type.NUMBER }
        },
        required: ["match", "confidence"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text.trim());
    return result.match && result.confidence > 0.7;
  } catch (e) {
    console.error("Failed to parse verification result", e);
    return false;
  }
}
