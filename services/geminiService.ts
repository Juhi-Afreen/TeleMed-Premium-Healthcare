
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getHealthAssistantResponse = async (userMessage: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: "You are a helpful and professional Health Assistant for the TeleMed application. You provide general health guidance, explain medical terms simply, and encourage users to consult with their primary doctors for specific medical advice. Be empathetic, clear, and concise.",
      },
    });
    return response.text || "I'm sorry, I'm having trouble connecting right now. Please try again later.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I couldn't process that. Please consult your doctor for medical advice.";
  }
};
