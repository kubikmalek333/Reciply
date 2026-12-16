import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (body.akce === "kalorie") {
      const { jidloText } = body;
      if (!jidloText) {
        return NextResponse.json({ error: "Zadej název jídla." }, { status: 400 });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `Odhadni nutriční hodnoty pro toto jídlo/porci: "${jidloText}". Uveď název, gramáž, kalorie (kcal), bílkoviny (g), sacharidy (g), vlákninu (g) a tuky (g). Odpověz v češtině.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nazev: { type: Type.STRING },
              gramaz: { type: Type.NUMBER },
              kalorie: { type: Type.NUMBER },
              bilkoviny: { type: Type.NUMBER },
              sacharidy: { type: Type.NUMBER },
              vlaknina: { type: Type.NUMBER },
              tuky: { type: Type.NUMBER },
            },
            required: ["nazev", "gramaz", "kalorie", "bilkoviny", "sacharidy", "vlaknina", "tuky"],
          },
        },
      });

      return NextResponse.json(JSON.parse(response.text || "{}"));
    }

    const { imageBase64, mimeType, surovinyText, preference } = body;

    if (!imageBase64 && !surovinyText) {
      return NextResponse.json(
        { error: "Nahraj fotku nebo zadej suroviny." },
        { status: 400 }
      );
    }

    let prompt = "";
    const contents: any[] = [];

    if (imageBase64) {
      contents.push({
        inlineData: {
          data: imageBase64,
          mimeType: mimeType || "image/jpeg",
        },
      });
      prompt = `Podívej se na fotku lednice nebo potravin. 
      1. Identifikuj suroviny.
      ${surovinyText ? `2. Uživatel přidal: ${surovinyText}.` : ""}
      3. Navrhni 3 recepty. Ke každému receptu vypiš seznam ingrediencí s jejich gramáží a nutričními hodnotami.`;
    } else {
      prompt = `Uživatel chce uvařit z těchto surovin: "${surovinyText}".
      1. Vypiš suroviny.
      2. Navrhni 3 recepty. Ke každému receptu vypiš seznam ingrediencí s jejich gramáží a nutričními hodnotami.`;
    }

    if (preference) {
      prompt += ` Zohledni požadavek: ${preference}.`;
    }
    prompt += ` Odpověz v češtině.`;

    contents.push(prompt);

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suroviny: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recepty: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nazev: { type: Type.STRING },
                  casPripravy: { type: Type.STRING },
                  ingredience: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        nazev: { type: Type.STRING },
                        gramaz: { type: Type.NUMBER },
                        kalorie: { type: Type.NUMBER },
                        bilkoviny: { type: Type.NUMBER },
                        sacharidy: { type: Type.NUMBER },
                        vlaknina: { type: Type.NUMBER },
                        tuky: { type: Type.NUMBER },
                      },
                      required: ["nazev", "gramaz", "kalorie", "bilkoviny", "sacharidy", "vlaknina", "tuky"],
                    },
                  },
                  postup: { type: Type.STRING },
                },
                required: ["nazev", "casPripravy", "ingredience", "postup"],
              },
            },
          },
          required: ["suroviny", "recepty"],
        },
      },
    });

    return NextResponse.json(JSON.parse(response.text || "{}"));
  } catch (error) {
    console.error("Chyba při generování:", error);
    return NextResponse.json(
      { error: "Nepodařilo se zpracovat požadavek." },
      { status: 500 }
    );
  }
}