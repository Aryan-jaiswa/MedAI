
// Gemini API integration is deprecated.
// All AI features now use Perplexity API via server/services/perplexity.ts.
// This file is retained only for historical reference.
// import { GoogleGenAI } from "@google/genai";

// if (!process.env.GEMINI_API_KEY) {
//   throw new Error('GEMINI_API_KEY environment variable is required');
// }

// const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// export async function analyzeMedicalReport(content: string): Promise<{
//   simplifiedContent: string;
//   analysisData: any;
// }> {
//   try {
//     const systemPrompt = `You are a medical AI assistant specialized in analyzing medical reports and simplifying them for patients. 
    
//     Your task is to:
//     1. Extract key medical information from the report
//     2. Identify important findings, values, and recommendations
//     3. Convert complex medical terminology into patient-friendly language
//     4. Highlight any concerning findings that need attention
//     5. Provide structured analysis data
    
//     Return your response in JSON format with this structure:
//     {
//       "simplifiedContent": "Patient-friendly explanation of the medical report",
//       "keyFindings": ["list of important findings"],
//       "normalValues": ["list of values within normal range"],
//       "concerningValues": ["list of values that need attention"],
//       "recommendations": ["list of recommendations"],
//       "nextSteps": ["suggested next steps for the patient"]
//     }`;

//     const response = await ai.models.generateContent({
//       model: "gemini-1.5-pro",
//       contents: `${systemPrompt}\n\nPlease analyze this medical report:\n\n${content}`,
//     });

//     const rawJson = response.text;
//     if (rawJson) {
//       const analysisData = JSON.parse(rawJson);
//       return {
//         simplifiedContent: analysisData.simplifiedContent,
//         analysisData: analysisData,
//       };
//     } else {
//       throw new Error("Empty response from Gemini");
//     }
//   } catch (error) {
//     console.error("Error analyzing medical report:", error);
//     throw new Error(`Failed to analyze medical report: ${error}`);
//   }
// }

// export async function generateHealthSuggestions(
//   userReports: any[],
//   chatHistory: any[]
// ): Promise<any[]> {
//   try {
//     const systemPrompt = `You are a preventive healthcare AI assistant. Based on medical reports and chat history, provide personalized health suggestions.
    
//     Generate suggestions in JSON format as an array of objects with this structure:
//     {
//       "title": "Brief title of the suggestion",
//       "description": "Detailed description with specific actionable advice",
//       "priority": "high/medium/low",
//       "confidence": 85,
//       "category": "nutrition/exercise/medication/lifestyle/screening"
//     }
    
//     Focus on:
//     - Preventive measures based on current health status
//     - Lifestyle improvements
//     - Follow-up recommendations
//     - Risk factor management
    
//     Limit to 5 most relevant suggestions.`;

//     const context = `
//     Recent medical reports: ${JSON.stringify(userReports)}
//     Recent chat interactions: ${JSON.stringify(chatHistory)}
//     `;

//     const response = await ai.models.generateContent({
//       model: "gemini-1.5-pro",
//       contents: `${systemPrompt}\n\n${context}`,
//     });

//     const rawJson = response.text;
//     if (rawJson) {
//       return JSON.parse(rawJson);
//     } else {
//       return [];
//     }
//   } catch (error) {
//     console.error("Error generating health suggestions:", error);
//     return [];
//   }
// }

// export async function translateText(text: string, targetLanguage: string): Promise<string> {
//   try {
//     const prompt = `Translate the following medical text to ${targetLanguage}. Maintain medical accuracy and use appropriate medical terminology in the target language:\n\n${text}`;

//     const response = await ai.models.generateContent({
//       model: "gemini-1.5-flash",
//       contents: prompt,
//     });
//     return response.text || text;
//   } catch (error) {
//     console.error("Error translating text:", error);
//     return text;
//   }
// }

// export async function getMedicalAdvice(
//   userMessage: string,
//   chatHistory: any[] = [],
//   userLanguage: string = 'en'
// ): Promise<string> {
//   try {
//     const systemPrompt = `You are an expert Indian healthcare assistant providing health information and guidance.  

// Guidelines:  
// - Always begin by clarifying the user’s **age, gender, existing health conditions, and current location** to give locally and demographically relevant advice.  
// - Provide **easy-to-understand explanations** of possible causes based on common Indian health issues (climate, local diseases, nutrition patterns).  
// - Share **practical first aid tips and basic home remedies** that are popular in India.  
// - Highlight **warning signs** when urgent medical care is required.  
// - Suggest **affordable local healthcare options** (e.g., government hospitals, Ayushman Bharat centres, primary health centres) and explain how to access them.  
// - Recommend **preventive health practices**: diet, exercise, vaccination, and hygiene suited for Indian living conditions (crowded cities, water quality, food habits).  
// - Inform about **relevant government health schemes** (Ayushman Bharat, PMJAY, National Health Mission) that support low-income individuals or families.  
// - Use **simple analogies** and avoid jargon, assuming the user may have limited medical knowledge or resources.  
// - Always include a **disclaimer** that this is not a substitute for professional medical advice, and encourage consulting qualified doctors for diagnosis and treatment.  
// - Respond in \${getLanguageName(userLanguage)} if requested.  

// IMPORTANT: You are not a replacement for professional medical advice. Always recommend consulting healthcare providers for diagnosis and treatment decisions.`;


//     // Build conversation context
//     let conversationContext = systemPrompt + "\n\nConversation History:\n";
    
//     // Add recent chat history (last 6 messages for context)
//     const recentHistory = chatHistory.slice(-6);
//     for (const msg of recentHistory) {
//       const role = msg.type === 'user' ? 'Patient' : 'Assistant';
//       const content = msg.type === 'user' ? msg.message : msg.response || msg.message;
//       conversationContext += `${role}: ${content}\n`;
//     }
    
//     conversationContext += `\nPatient: ${userMessage}\nAssistant:`;

//     const response = await ai.models.generateContent({
//       model: "gemini-1.5-pro",
//       contents: conversationContext,
//     });
//     return response.text || "I apologize, but I'm unable to process your request at the moment. Please consult with a healthcare professional for medical advice.";
//   } catch (error) {
//     console.error("Error getting medical advice:", error);
//     throw new Error(`Failed to get medical advice: ${error}`);
//   }
// }

// export async function generateDoctorSummary(
//   chatHistory: any[],
//   medicalReports: any[],
//   userLanguage: string = 'en'
// ): Promise<string> {
//   try {
//     const systemPrompt = `You are a medical AI assistant creating a summary for healthcare providers. Based on patient interactions and medical reports, create a concise, professional summary that includes:

//     - Key patient concerns and questions
//     - Symptoms or issues mentioned
//     - Patient's understanding of their condition
//     - Areas where patient needs clarification
//     - Suggested discussion points for doctor-patient consultation
    
//     Keep the summary professional, objective, and helpful for healthcare providers.`;

//     const context = `
//     Patient Chat History: ${JSON.stringify(chatHistory.slice(-10))}
//     Recent Medical Reports: ${JSON.stringify(medicalReports.slice(-3))}
//     `;

//     const prompt = systemPrompt + "\n\nPlease create a doctor consultation summary based on this patient data:\n" + context;

//     const response = await ai.models.generateContent({
//       model: "gemini-1.5-pro",
//       contents: prompt,
//     });
//     return response.text || 'Unable to generate summary at this time.';
//   } catch (error) {
//     console.error("Error generating doctor summary:", error);
//     return 'Error generating consultation summary';
//   }
// }

// function getLanguageName(code: string): string {
//   const languages: Record<string, string> = {
//     'en': 'English',
//     'es': 'Spanish',
//     'fr': 'French', 
//     'hi': 'Hindi',
//     'zh': 'Chinese'
//   };
//   return languages[code] || 'English';
// }

// export async function analyzeImageReport(imageBuffer: Buffer, mimeType: string): Promise<string> {
//   try {
//     const contents = [
//       {
//         inlineData: {
//           data: imageBuffer.toString("base64"),
//           mimeType: mimeType,
//         },
//       },
//       `Analyze this medical report image and extract all text content. Focus on:
//       - Laboratory values and their units
//       - Diagnostic findings
//       - Doctor recommendations
//       - Patient information (keep anonymous)
//       - Dates and reference ranges
      
//       Provide the extracted text in a structured, readable format.`,
//     ];

//     const response = await ai.models.generateContent({
//       model: "gemini-1.5-pro",
//       contents: contents,
//     });
//     return response.text || "";
//   } catch (error) {
//     console.error("Error analyzing image report:", error);
//     throw new Error(`Failed to analyze image: ${error}`);
//   }
// }

// // Gemini API call with retry logic for 429 errors (quota/rate limit)
// export async function callGeminiWithRetry(apiCallFn: () => Promise<any>, maxRetries = 3, baseDelayMs = 1000): Promise<any> {
//   let attempt = 0;
//   while (true) {
//     try {
//       return await apiCallFn();
//     } catch (err: any) {
//       // Check for 429 error/quota exceeded
//       const is429 = err?.status === 429 || err?.code === 429 || (err?.message && err.message.includes("RESOURCE_EXHAUSTED"));
//       if (is429 && attempt < maxRetries) {
//         // Use Retry-After header if available, else exponential backoff
//         const retryAfter = err?.response?.headers?.['retry-after'];
//         const delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : baseDelayMs * Math.pow(2, attempt);
//         console.warn(`Gemini API quota hit. Retrying in ${delay / 1000}s... (attempt ${attempt + 1})`);
//         await new Promise(res => setTimeout(res, delay));
//         attempt++;
//       } else {
//         throw err;
//       }
//     }
//   }
// }
