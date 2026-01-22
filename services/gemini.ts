
import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";

export async function tryOnClothes(
  modelBase64: string, 
  modelMime: string, 
  clothBase64: string, 
  clothMime: string,
  aspectRatio: AspectRatio,
  imageSize: ImageSize,
  userPrompt: string
): Promise<string> {
  // Khởi tạo instance mới để đảm bảo dùng API Key mới nhất từ người dùng chọn
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemPrompt = `
    VIRTUAL TRY-ON TASK (HIGH RESOLUTION):
    - Target: Image 1 (The person).
    - Garment: Image 2 (The clothing).
    
    INSTRUCTIONS:
    1. Identify if Image 2 is a top, bottom, or full outfit.
    2. Replace the corresponding clothing on the person in Image 1 with the item from Image 2.
    3. Maintain EXACT identity, facial features, hair, and body pose of the person in Image 1.
    4. Maintain the EXACT background from Image 1.
    5. The clothing must look natural, high-quality, and properly draped at ${imageSize} resolution.
    
    ADDITIONAL STYLING: ${userPrompt || "Make it look professional and realistic."}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        { inlineData: { data: modelBase64, mimeType: modelMime } },
        { inlineData: { data: clothBase64, mimeType: clothMime } },
        { text: systemPrompt },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: imageSize,
      }
    }
  });

  let imageUrl = '';
  const candidates = response.candidates;
  if (candidates && candidates.length > 0 && candidates[0].content && candidates[0].content.parts) {
    for (const part of candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        break;
      }
    }
  }

  if (!imageUrl) {
    const textPart = candidates?.[0]?.content?.parts?.find(p => p.text);
    throw new Error(textPart?.text || "Không thể tạo ảnh. Có thể do chính sách an toàn hoặc lỗi kết nối.");
  }

  return imageUrl;
}
