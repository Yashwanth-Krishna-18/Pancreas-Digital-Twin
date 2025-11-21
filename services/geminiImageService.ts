
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const model = "gemini-2.5-flash-image";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Edits an image using a text prompt with the Gemini 2.5 Flash Image model.
 * @param base64ImageData The base64-encoded string of the image (without the data URI prefix).
 * @param mimeType The MIME type of the image (e.g., 'image/png').
 * @param prompt The text prompt describing the desired edit.
 * @returns A promise that resolves to the base64-encoded string of the edited image.
 */
export const editImageWithPrompt = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  const maxRetries = 3;
  let currentAttempt = 0;
  let baseDelay = 2000; // Start with 2 seconds

  while (true) {
    try {
      currentAttempt++;
      const response = await ai.models.generateContent({
        model: model,
        contents: {
          parts: [
            {
              inlineData: {
                data: base64ImageData,
                mimeType: mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      // Find the first part in the response that contains image data
      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.inlineData?.data) {
          return part.inlineData.data;
        }
      }

      // If no image data is found, check for a text response (often contains refusal reason)
      const textPart = response.candidates?.[0]?.content?.parts?.find((part) => part.text);
      if (textPart?.text) {
        throw new Error(`Gemini returned text instead of an image: "${textPart.text}"`);
      }

      throw new Error("No image data found in the Gemini API response.");

    } catch (error: any) {
      // Check if it's a 429/Quota error
      const errorMessage = error?.message || JSON.stringify(error);
      const isRateLimit = errorMessage.includes('429') || 
                          errorMessage.includes('RESOURCE_EXHAUSTED') || 
                          errorMessage.includes('Quota exceeded');

      // Retry logic
      if (isRateLimit && currentAttempt <= maxRetries) {
        console.warn(`Gemini API quota hit (Attempt ${currentAttempt}/${maxRetries}). Retrying in ${baseDelay}ms...`);
        await sleep(baseDelay);
        baseDelay *= 2; // Exponential backoff
        continue;
      }

      console.error("Error editing image with Gemini:", error);
      
      // Refined error handling for final failure
      if (isRateLimit) {
         throw new Error("Gemini API usage limit exceeded. Please try again in a minute.");
      }

      if (error.message && (error.message.startsWith("Gemini returned text") || error.message.startsWith("No image data"))) {
        throw error;
      }

      // Attempt to parse a more specific error message from the Gemini response if available
      let cleanError = "An unexpected error occurred.";
      try {
         if (error?.response?.data?.error?.message) {
             cleanError = error.response.data.error.message;
         } else if (error.message) {
             cleanError = error.message;
         }
      } catch (e) {}

      // Avoid returning the massive JSON blob in the UI
      if (cleanError.includes('{') && cleanError.length > 100) {
          cleanError = "An error occurred while communicating with the Gemini API.";
      }

      throw new Error(cleanError);
    }
  }
};
