import { GoogleGenAI, Modality, GenerateContentResponse, Type } from "@google/genai";
import { ImageData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const addPersonToImage = async (
  baseImage: ImageData,
  personImages: ImageData[],
  descriptions: string[],
  customPrompt?: string,
): Promise<string> => {
  try {
    const imageParts = personImages.map(personImage => ({
      inlineData: {
        data: personImage.base64,
        mimeType: personImage.mimeType,
      },
    }));

    const descriptionText = descriptions.map((desc, index) => `Person ${index + 1}: ${desc}`).join('\n');
    
    const promptText = `You are an expert photo editor. Your task is to seamlessly add one or more people into a background scene.

You will be given a sequence of images. The VERY FIRST image is the background scene. All subsequent images are of the people you need to add.

**CRITICAL INSTRUCTIONS - YOU MUST FOLLOW THESE:**

1.  **MAINTAIN SCENE INTEGRITY.** The output image's aspect ratio and orientation (landscape or portrait) MUST be IDENTICAL to the original background scene image. Do not crop any part of the original scene. If there is not enough empty space to logically place the new person or people, you are permitted to *extend* the scene (outpainting) to create more room. The extended area must seamlessly match the style, lighting, and content of the original scene. For example, if it's a beach, extend the sand and sea.
2.  **ABSOLUTELY NO DELETIONS.** The goal is to *add* people to the existing scene. You must not remove, delete, or replace any people, animals, or significant objects that are already present in the original background photo. The final image must contain everything from the original scene plus the new people.
3.  **BE REALISTIC.** The added people must look natural. Pay close attention to:
    *   **Scale:** They should be the right size for their position in the scene.
    *   **Lighting & Shadows:** Match the lighting and cast realistic shadows consistent with the scene's light source.
    *   **Placement:** Find a logical, empty space for them to stand or sit. If adding multiple people, group them together naturally.
4.  **PRESERVE LIKENESS.** The people you add must look exactly like they do in their source photos. Use their descriptions to understand their features.
5.  **INCLUDE EVERYONE.** Each source photo of people to add might contain one or more individuals. It is crucial that you identify and include **every single person** from each of these source photos in the final output. Do not exclude anyone.

**People to Add:**
${descriptionText}
${customPrompt ? `\n**User Instructions:**\n${customPrompt}` : ''}

Now, perform the edit on the first image provided. The final output must be ONLY the edited image, with no text or other artifacts.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: baseImage.base64,
              mimeType: baseImage.mimeType,
            },
          },
          ...imageParts,
          {
            text: promptText,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });
    
    // Find the image part in the response
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image was generated. The model may have refused the request.");

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return Promise.reject(error);
    }
    return Promise.reject(new Error("An unknown error occurred while generating the image."));
  }
};


export const describeImage = async (image: ImageData): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: image.base64,
              mimeType: image.mimeType,
            },
          },
          {
            text: "Describe the person in this image in detail for an AI image generator. Focus on key visual features like age, gender, hair style and color, facial features, and what they are wearing.",
          },
        ],
      },
    });
    return response.text;
  } catch(error) {
    console.error("Error calling Gemini API for description:", error);
    if (error instanceof Error) {
        return Promise.reject(error);
    }
    return Promise.reject(new Error("An unknown error occurred while describing the image."));
  }
}

export const getSceneSuggestions = async (image: ImageData): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: image.base64,
              mimeType: image.mimeType,
            },
          },
          {
            text: "Analyze this image of a scene. Based on the contents, suggest 4 short, creative actions or placements for people being added to this photo. The suggestions should be concise phrases. For example, if it's a beach, suggest 'building a sandcastle' or 'wearing sunglasses'. If it's a park, suggest 'sitting on the bench' or 'having a picnic'. They should be things that would make sense in the scene.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "A short prompt suggestion."
          }
        },
      },
    });

    const jsonString = response.text.trim();
    const suggestions = JSON.parse(jsonString);

    if (Array.isArray(suggestions) && suggestions.every(s => typeof s === 'string')) {
      return suggestions;
    }
    
    throw new Error("Invalid format for suggestions received from API.");

  } catch (error) {
    console.error("Error getting scene suggestions:", error);
    // Return empty array on failure to not break the UI
    return [];
  }
};