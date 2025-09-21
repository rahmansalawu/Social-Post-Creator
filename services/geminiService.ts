import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AnalysisResult, Opinion } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    speakerCount: { 
      type: Type.INTEGER, 
      description: 'The total number of unique speakers identified in the transcript.' 
    },
    summary: { 
      type: Type.STRING, 
      description: 'A brief, neutral summary of the entire conversation documented in the transcript.' 
    },
    topics: {
      type: Type.ARRAY,
      description: 'A list of the main topics or themes discussed in the transcript.',
      items: {
        type: Type.OBJECT,
        properties: {
          topic: { 
            type: Type.STRING, 
            description: 'The name or title of the topic.' 
          },
          opinions: {
            type: Type.ARRAY,
            description: 'A list of key opinions, quotes, or statements related to this topic.',
            items: {
              type: Type.OBJECT,
              properties: {
                speaker: { 
                  type: Type.STRING, 
                  description: 'The speaker who made the statement. Use "Unknown" if not identifiable.' 
                },
                statement: { 
                  type: Type.STRING, 
                  description: 'The specific quote or statement made by the speaker. This MUST be a verbatim extraction from the text.' 
                }
              },
              required: ['speaker', 'statement']
            }
          }
        },
        required: ['topic', 'opinions']
      }
    }
  },
  required: ['speakerCount', 'summary', 'topics']
};

export const analyzeTranscript = async (transcript: string): Promise<AnalysisResult> => {
  const prompt = `Analyze the following transcript. Your task is to deconstruct it into a structured JSON format.

  Instructions:
  1.  **Count Speakers**: Determine the total number of unique speakers. If speakers are not explicitly named, label them as "Speaker 1", "Speaker 2", etc.
  2.  **Summarize**: Write a concise, neutral summary of the entire conversation.
  3.  **Identify Topics**: Extract the main topics or themes discussed.
  4.  **Extract Opinions/Statements**: For each topic, pull out key quotes, opinions, or statements. For each "statement", you MUST extract the exact, verbatim quote from the transcript. Do not paraphrase or summarize the speaker's words.
  5.  **Attribute Speakers**: For each statement, identify which speaker said it.
  
  Transcript to analyze:
  ---
  ${transcript}
  ---
  
  Please provide the output as a a single JSON object that strictly adheres to the provided schema. Do not include any markdown formatting or any text outside of the JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text;
    if (!jsonText) {
        throw new Error("Received an empty response from the API.");
    }
    return JSON.parse(jsonText) as AnalysisResult;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze transcript. The AI model returned an error.");
  }
};


const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};


// Private helper function to call the image model
const _callImageModel = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
    const imagePart = {
        inlineData: {
            mimeType,
            data: base64ImageData,
        },
    };

    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }

    throw new Error("The AI did not return an image. It may have refused the request.");
};


export const generateSocialImage = async (imageFile: File, opinion: Opinion, topic: string): Promise<string> => {
    try {
        const base64ImageData = await fileToBase64(imageFile);
        const prompt = `You are a social media graphic designer. Your task is to create a professional and eye-catching post.
- Use the provided image as the main visual element.
- Prominently display the following quote on the image: "${opinion.statement}"
- Attribute the quote to "${opinion.speaker}".
- Add the topic "${topic}" as a category tag or subtitle.
- The design should be clean, modern, and highly readable. Ensure good contrast between the text and the background image. Do not alter the person in the image, only add text overlays and subtle design elements.
- It is absolutely critical that all text is spelled perfectly. Double-check every word from the quote, speaker, and topic for correct spelling.`;
        
        return await _callImageModel(base64ImageData, imageFile.type, prompt);

    } catch (error) {
        console.error("Error calling Gemini Image API for generation:", error);
        throw new Error("Failed to generate social media image.");
    }
};

export const editSocialImage = async (base64ImageDataWithPrefix: string, editPrompt: string): Promise<string> => {
    try {
        const parts = base64ImageDataWithPrefix.split(',');
        if (parts.length !== 2) throw new Error("Invalid base64 string format.");

        const prefix = parts[0];
        const base64Data = parts[1];

        const mimeTypeMatch = prefix.match(/:(.*?);/);
        if (!mimeTypeMatch || !mimeTypeMatch[1]) throw new Error("Could not determine MIME type from base64 string.");
        const mimeType = mimeTypeMatch[1];

        return await _callImageModel(base64Data, mimeType, editPrompt);

    } catch (error) {
        console.error("Error calling Gemini Image API for editing:", error);
        throw new Error("Failed to edit social media image.");
    }
}