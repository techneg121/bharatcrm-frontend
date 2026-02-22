
import { GoogleGenAI, Type } from "@google/genai";
import { Lead } from "../types";

export const getLeadInsights = async (lead: Lead) => {
  // Always create a new GoogleGenAI instance right before making an API call to ensure it uses the most up-to-date API_KEY.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    As a senior sales strategist for an Indian SME, analyze this lead and provide:
    1. A score from 0-100 on quality.
    2. Suggested next follow-up action.
    3. Potential challenges with this lead.
    
    Lead Data:
    Name: ${lead.name}
    Company: ${lead.company}
    Source: ${lead.source}
    Current Status: ${lead.status}
    Estimated Value: ₹${lead.value}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { 
              type: Type.NUMBER,
              description: 'Quality score from 0-100'
            },
            action: { 
              type: Type.STRING,
              description: 'Next recommended follow-up action'
            },
            challenges: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: 'Potential hurdles with this lead'
            },
            summary: { 
              type: Type.STRING,
              description: 'Concise strategy summary'
            }
          },
          propertyOrdering: ["score", "action", "challenges", "summary"]
        }
      }
    });

    // Access the .text property directly (do not call it as a function)
    const jsonStr = (response.text || '{}').trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini Insights Error:", error);
    return null;
  }
};

export const generateFollowUpTemplate = async (lead: Lead) => {
  // Always create a new GoogleGenAI instance right before making an API call.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Generate a professional WhatsApp follow-up message for a lead named ${lead.name} from ${lead.company}. They came through ${lead.source} and are currently in the ${lead.status} stage. The message should be friendly yet professional, suitable for a business in India. Keep it under 100 words.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    // Access the .text property directly
    return response.text;
  } catch (error) {
    console.error("Gemini Template Error:", error);
    return "Error generating template. Please try again.";
  }
};
