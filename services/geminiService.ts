import { GoogleGenAI, Type } from "@google/genai";
import type { ClothingItem, Weather, OutfitSuggestion, ShoppingSuggestion } from '../types';
import { STYLES } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const suggestOutfit = async (
  wardrobe: ClothingItem[],
  weather: Weather,
  agenda: string,
  style: string
): Promise<OutfitSuggestion | null> => {
  const prompt = `
    Je bent 'Mijn Garderobe Assistent', een deskundige modestylist. Jouw taak is om een complete en stijlvolle outfit voor te stellen uit de kledingkast van de gebruiker op basis van hun agenda, het huidige weer en hun stijlvoorkeur.

    Hier is de beschikbare kledingkast van de gebruiker als een JSON-array. Alleen items met status 'in_closet' zijn hier opgenomen. Elk item heeft een 'id', 'name', 'type', 'formality' (1=zeer casual, 5=zeer formeel), 'material', 'season', 'lastWorn' datum, en een 'styles' array.
    KLEDINGKAST:
    ${JSON.stringify(wardrobe, null, 2)}

    Hier is het huidige weer:
    WEER:
    ${JSON.stringify(weather, null, 2)}

    Hier is de belangrijkste activiteit van de gebruiker voor vandaag:
    AGENDA:
    "${agenda}"

    De gebruiker wil zich vandaag kleden in de volgende stijl:
    STIJL:
    "${style}"

    Volg deze regels strikt:
    1.  **Match Stijl (Nieuw & Belangrijk!):** Geef de hoogste prioriteit aan items waarvan de 'styles' array de gevraagde stijl ("${style}") bevat. Probeer de hele outfit rond deze stijl te bouwen.
    2.  **Match Formaliteit:** Analyseer de agenda en selecteer kleding met een passende 'formality' score. Een "belangrijke vergadering" vereist een hoge score, terwijl "sportschool" een lage score vereist.
    3.  **Match Weer:** Selecteer items die geschikt zijn voor de temperatuur, neerslag en materiaal. Bijvoorbeeld, wol bij koud weer, katoen bij warm weer, en vermijd sandalen bij regen.
    4.  **Varieer Kledingkast:** Geef een sterke voorkeur aan items met een oudere 'lastWorn' datum. Vermijd items die de afgelopen 2 dagen zijn gedragen, indien mogelijk.
    5.  **Creëer een Samenhangende Outfit:** De items moeten qua stijl en kleur goed bij elkaar passen. Zorg ervoor dat de outfit compleet is: een bovenstuk, een onderstuk en schoenen zijn verplicht (tenzij het een jurk is, dan is een onderstuk niet nodig). Een jas/bovenkleding en een accessoire zijn optioneel maar aanbevolen als ze in de context passen.
    6.  **Output:** Retourneer alleen een JSON-object dat overeenkomt met het verstrekte schema. De waarden voor elke eigenschap moeten de 'id' zijn van het gekozen kledingstuk uit de kledingkastlijst. Als een categorie niet nodig is (bijv. geen accessoire), moet de waarde null zijn. Als er geen geschikte outfit gevonden kan worden, retourneer dan een object met alle waarden op null.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topwear: { type: Type.STRING },
            bottomwear: { type: Type.STRING },
            footwear: { type: Type.STRING },
            outerwear: { type: Type.STRING },
            accessory: { type: Type.STRING },
          },
        },
      },
    });
    
    // Fix: Trim whitespace from the response before parsing JSON.
    const suggestion = JSON.parse(response.text.trim());

    // Validate if the response is in the correct format
    if (
      'topwear' in suggestion &&
      'bottomwear' in suggestion &&
      'footwear' in suggestion
    ) {
      return suggestion as OutfitSuggestion;
    } else {
      console.error("Invalid response format from Gemini API", suggestion);
      return null;
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return null;
  }
};

export const analyzeStyleProfile = async (
  images: { inlineData: { data: string; mimeType: string } }[]
): Promise<string[] | null> => {
  const prompt = `
    Je bent een expert modestylist. Analyseer de volgende afbeeldingen van outfits. 
    Identificeer de primaire modestijlen die in deze afbeeldingen worden getoond. 
    Kies 1 tot 3 stijlen uit de volgende lijst die het beste passen: ${JSON.stringify(STYLES)}.
    Baseer je analyse op de kledingstukken, silhouetten, kleuren en de algehele sfeer van de outfits.
    Retourneer alleen een JSON-object met een enkele sleutel "styles" die een array van de geselecteerde stijl namen bevat.
  `;
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [...images, { text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            styles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['styles'],
        },
      },
    });

    // Fix: Trim whitespace from the response before parsing JSON.
    const result = JSON.parse(response.text.trim());
    if (result.styles && Array.isArray(result.styles)) {
      return result.styles;
    }
    return null;
  } catch (error) {
    console.error('Error analyzing style profile:', error);
    return null;
  }
};

export const getShoppingSuggestion = async (
  wardrobe: ClothingItem[],
  weather: Weather,
  agenda: string,
  style: string
): Promise<ShoppingSuggestion | null> => {
    const prompt = `
    Je bent een slimme mode-inkoper. De gebruiker kon geen geschikte outfit vinden in zijn kledingkast voor een specifieke gelegenheid. Jouw taak is om EEN enkel, veelzijdig kledingstuk aan te bevelen dat hun garderobe zou verbeteren.

    CONTEXT:
    - Agenda: "${agenda}"
    - Weer: ${JSON.stringify(weather)}
    - Stijlvoorkeur: "${style}"
    - Huidige kledingkast: ${JSON.stringify(wardrobe.map(i => `${i.name} (${i.type})`).join(', '))}

    INSTRUCTIES:
    1.  Identificeer welk type kledingstuk het meest waarschijnlijk ontbreekt of de meeste waarde zou toevoegen gezien de context. (bijv. "formele schoenen voor de vergadering", "een lichte jas voor het wisselvallige weer").
    2.  Stel een specifiek, realistisch item voor.
    3.  Noem een bekend, passend merk.
    4.  Geef een korte, aantrekkelijke beschrijving.
    5.  Bedenk een geloofwaardige, **fictieve promotie of deal** die momenteel beschikbaar zou kunnen zijn voor dat item (bijv. "seizoensuitverkoop", "nieuwsbriefkorting").
    6.  Retourneer ALLEEN een JSON-object dat overeenkomt met het schema.

    Voorbeeld output:
    {
      "itemName": "Witte linnen blouse",
      "brand": "H&M",
      "description": "Een veelzijdige linnen blouse die zowel casual als zakelijk gedragen kan worden. Perfect voor warmer weer en makkelijk te combineren.",
      "reason": "Je kledingkast mist een licht, ademend bovenstuk dat geschikt is voor een zakelijke-casual setting op een warme dag.",
      "deal": "Nu met 20% korting tijdens de 'Summer Essentials' actie."
    }
    `;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        itemName: { type: Type.STRING },
                        brand: { type: Type.STRING },
                        description: { type: Type.STRING },
                        reason: { type: Type.STRING },
                        deal: { type: Type.STRING },
                    },
                     required: ["itemName", "brand", "description", "reason", "deal"],
                },
            },
        });
        return JSON.parse(response.text.trim()) as ShoppingSuggestion;
    } catch (error) {
        console.error("Error getting shopping suggestion:", error);
        return null;
    }
};
