import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

export const initGemini = () => {
  if (!process.env.API_KEY) {
    console.warn("Gemini API Key not found. AI features disabled.");
    return;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
};

export const generateOfferDetails = async (serviceName: string, rewardAmount: string): Promise<{ name: string, commissionText: string } | null> => {
  initGemini();
  if (!aiClient) return null;

  try {
    const prompt = `
      I run a service business offering "${serviceName}". 
      I want to create an affiliate offer where I pay "${rewardAmount}" to referrers.
      
      Please generate:
      1. A catchy, short name for this offer (max 5 words).
      2. A professional but enticing commission description explaining the reward (max 1 sentence).

      Return ONLY JSON in this format:
      {
        "name": "Offer Name",
        "commissionText": "Description"
      }
    `;

    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini generation failed", error);
    return null;
  }
};