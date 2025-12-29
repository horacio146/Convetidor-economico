
import { GoogleGenAI, Type } from "@google/genai";
import { ExchangeRates } from "../types";

export const fetchEconomicIndicators = async (): Promise<ExchangeRates> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Necesito los valores actuales en pesos chilenos (CLP) para:
    1. Un Dólar Observado (USD)
    2. Una Unidad de Fomento (UF)
    3. Una Unidad Tributaria Mensual (UTM)
    
    Por favor, busca la información más reciente de fuentes oficiales como el Banco Central de Chile o el SII.
    Formatea la respuesta como un objeto JSON puro con las llaves: usd_val, uf_val, utm_val.
    Asegúrate de que los valores sean números.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            usd_val: { type: Type.NUMBER },
            uf_val: { type: Type.NUMBER },
            utm_val: { type: Type.NUMBER }
          },
          required: ["usd_val", "uf_val", "utm_val"]
        }
      },
    });

    const data = JSON.parse(response.text || '{}');
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || 'Fuente externa',
        uri: chunk.web?.uri || '#'
      }))
      .filter((s: any) => s.uri !== '#') || [];

    return {
      clp_to_usd: 1 / data.usd_val,
      clp_to_uf: 1 / data.uf_val,
      clp_to_utm: 1 / data.utm_val,
      lastUpdated: new Date().toLocaleDateString('es-CL'),
      sources
    };
  } catch (error) {
    console.error("Error fetching rates:", error);
    // Fallback static rates in case of API failure (approximate values for early 2024)
    return {
      clp_to_usd: 1 / 950,
      clp_to_uf: 1 / 37000,
      clp_to_utm: 1 / 65000,
      lastUpdated: 'Datos de respaldo (Error de red)',
      sources: []
    };
  }
};
