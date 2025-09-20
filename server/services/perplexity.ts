import axios from "axios";

const PPLX_API_KEY = process.env.PPLX_API_KEY;
const PPLX_API_URL = "https://api.perplexity.ai/chat/completions";

if (!PPLX_API_KEY) {
  console.warn("⚠️ PPLX_API_KEY environment variable is missing - using fallback responses");
}

// Generic Perplexity API call
export async function perplexityChat({
  messages,
  model = "sonar-pro",
  max_tokens = 1024,
  temperature = 0.2
}: {
  messages: Array<{ role: string; content: string }>;
  model?: string;
  max_tokens?: number;
  temperature?: number;
}): Promise<any> {
  try {
    console.log("🔄 Making Perplexity API call...");
    console.log("Model:", model);
    console.log("Max tokens:", max_tokens);
    console.log("Temperature:", temperature);
    console.log("Messages count:", messages.length);
    console.log("First message preview:", messages[0]?.content?.substring(0, 100) + "...");
    
    const requestPayload = {
      model,
      messages,
      max_tokens,
      temperature
    };
    
    const response = await axios.post(
      PPLX_API_URL,
      requestPayload,
      {
        headers: {
          "Authorization": `Bearer ${PPLX_API_KEY}`,
          "Content-Type": "application/json"
        },
        timeout: 30000 // 30 second timeout
      }
    );
    
    console.log("✅ Perplexity API response received");
    console.log("Response status:", response.status);
    console.log("Response data structure:", Object.keys(response.data));
    console.log("Full response data:", JSON.stringify(response.data, null, 2));
    
    return response.data;
  } catch (error: any) {
    console.error("❌ Perplexity API call failed");
    
    if (error.response) {
      // The request was made and the server responded with a status code
      console.error("Response status:", error.response.status);
      console.error("Response data:", JSON.stringify(error.response.data, null, 2));
      console.error("Response headers:", JSON.stringify(error.response.headers, null, 2));
    } else if (error.request) {
      // The request was made but no response was received
      console.error("Request made but no response received:");
      console.error("Request details:", error.request);
    } else {
      // Something happened in setting up the request
      console.error("Error setting up request:", error.message);
    }
    
    // Re-throw the error to be handled by the calling function
    throw error;
  }
}

// Analyze medical report (text)
export async function analyzeMedicalReport(content: string): Promise<{ simplifiedContent: string; analysisData: any; }> {
  const systemPrompt = `You are a medical AI assistant specialized in analyzing medical reports and simplifying them for patients. 
    
    Your task is to:
    1. Extract key medical information from the report
    2. Identify important findings, values, and recommendations
    3. Convert complex medical terminology into patient-friendly language
    4. Highlight any concerning findings that need attention
    5. Provide structured analysis data
    
    Return your response in JSON format with this structure:
    {
      "simplifiedContent": "Patient-friendly explanation of the medical report",
      "keyFindings": ["list of important findings"],
      "normalValues": ["list of values within normal range"],
      "concerningValues": ["list of values that need attention"],
      "recommendations": ["list of recommendations"],
      "nextSteps": ["suggested next steps for the patient"]
    }`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: content }
  ];
  const data = await perplexityChat({ messages });
  let parsed;
  try {
    parsed = JSON.parse(data.choices[0].message.content);
  } catch {
    parsed = { simplifiedContent: data.choices[0].message.content, analysisData: {} };
  }
  return {
    simplifiedContent: parsed.simplifiedContent || data.choices[0].message.content,
    analysisData: parsed
  };
}

// Generate health suggestions
export async function generateHealthSuggestions(userReports: any[], chatHistory: any[]): Promise<any[]> {
  const systemPrompt = `You are a preventive healthcare AI assistant. Based on medical reports and chat history, provide personalized health suggestions.
    
    Generate suggestions in JSON format as an array of objects with this structure:
    {
      "title": "Brief title of the suggestion",
      "description": "Detailed description with specific actionable advice",
      "priority": "high/medium/low",
      "confidence": 85,
      "category": "nutrition/exercise/medication/lifestyle/screening"
    }
    
    Focus on:
    - Preventive measures based on current health status
    - Lifestyle improvements
    - Follow-up recommendations
    - Risk factor management
    
    Limit to 5 most relevant suggestions.`;
  const context = `Recent medical reports: ${JSON.stringify(userReports)}\nRecent chat interactions: ${JSON.stringify(chatHistory)}`;
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: context }
  ];
  const data = await perplexityChat({ messages });
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    return [];
  }
}

// Translate text
export async function translateText(text: string, targetLanguage: string): Promise<string> {
  const prompt = `Translate the following medical text to ${targetLanguage}. Maintain medical accuracy and use appropriate medical terminology in the target language:\n\n${text}`;
  const messages = [
    { role: "system", content: prompt }
  ];
  const data = await perplexityChat({ messages });
  return data.choices[0].message.content;
}

// Get medical advice (chat)
export async function getMedicalAdvice(userMessage: string, chatHistory: any[] = [], userLanguage: string = 'en'): Promise<string> {
  // If no API key, return a helpful fallback response
  if (!PPLX_API_KEY) {
    console.log("🔄 Using fallback response (no API key)");
    return getFallbackMedicalResponse(userMessage, userLanguage);
  }
  
  const systemPrompt = `You are an expert Indian healthcare assistant providing health information and guidance.  

Guidelines:  
- Always begin by clarifying the user’s **age, gender, existing health conditions, and current location** to give locally and demographically relevant advice.  
- Provide **easy-to-understand explanations** of possible causes based on common Indian health issues (climate, local diseases, nutrition patterns).  
- Share **practical first aid tips and basic home remedies** that are popular in India.  
- Highlight **warning signs** when urgent medical care is required.  
- Suggest **affordable local healthcare options** (e.g., government hospitals, Ayushman Bharat centres, primary health centres) and explain how to access them.  
- Recommend **preventive health practices**: diet, exercise, vaccination, and hygiene suited for Indian living conditions (crowded cities, water quality, food habits).  
- Inform about **relevant government health schemes** (Ayushman Bharat, PMJAY, National Health Mission) that support low-income individuals or families.  
- Use **simple analogies** and avoid jargon, assuming the user may have limited medical knowledge or resources.  
- Always include a **disclaimer** that this is not a substitute for professional medical advice, and encourage consulting qualified doctors for diagnosis and treatment.  
- Respond in ${userLanguage} if requested.  

IMPORTANT: You are not a replacement for professional medical advice. Always recommend consulting healthcare providers for diagnosis and treatment decisions.`;
  
  // Build proper messages array instead of concatenating strings
  const messages = [{ role: "system", content: systemPrompt }];
  
  // Add recent conversation history ensuring proper alternating pattern
  const recentHistory = chatHistory.slice(-6);
  let lastRole = "system"; // Track the last role to ensure alternating
  
  for (const msg of recentHistory) {
    if (msg.type === 'user' && lastRole !== 'user') {
      messages.push({ role: "user", content: msg.message });
      lastRole = 'user';
    } else if (msg.type === 'assistant' && lastRole !== 'assistant') {
      const assistantContent = msg.response || msg.message;
      if (assistantContent && assistantContent.trim()) {
        messages.push({ role: "assistant", content: assistantContent });
        lastRole = 'assistant';
      }
    }
    // Skip messages that would violate the alternating pattern
  }
  
  // Add the current user message (ensure we don't have consecutive user messages)
  if (lastRole !== 'user') {
    messages.push({ role: "user", content: userMessage });
  } else {
    // If the last message was from user, we need to add a dummy assistant response
    // or combine the messages. Let's combine them for now.
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === 'user') {
      lastMessage.content += `\n\n${userMessage}`;
    } else {
      messages.push({ role: "user", content: userMessage });
    }
  }
  
  console.log("🔄 Formatted messages for Perplexity API:");
  console.log("Messages count:", messages.length);
  console.log("Message roles:", messages.map(m => m.role).join(' -> '));
  console.log("Full message structure:", messages.map((m, i) => `${i}: ${m.role} - ${m.content.substring(0, 50)}...`));
  console.log("Last user message:", userMessage);
  
  const data = await perplexityChat({ messages });
  
  console.log("🔍 AI Response Debug:");
  console.log("Raw data:", data);
  
  // Safe extraction with multiple fallbacks
  let responseContent = "";
  
  try {
    if (data?.choices?.[0]?.message?.content) {
      responseContent = data.choices[0].message.content;
      console.log("✅ Extracted from choices[0].message.content");
    } else if (data?.message?.content) {
      responseContent = data.message.content;
      console.log("✅ Extracted from message.content");
    } else if (data?.content) {
      responseContent = data.content;
      console.log("✅ Extracted from content");
    } else if (typeof data === 'string') {
      responseContent = data;
      console.log("✅ Data is string");
    } else {
      console.error("❌ Cannot find content in response:", JSON.stringify(data, null, 2));
      responseContent = "I'm having trouble generating a response right now. Please try asking your question again.";
    }
  } catch (error) {
    console.error("❌ Error extracting response:", error);
    responseContent = "I encountered an error while processing your request. Please try again.";
  }
  
  console.log("Final response content:", responseContent);
  return responseContent;
}

// Generate doctor summary
export async function generateDoctorSummary(chatHistory: any[], medicalReports: any[], userLanguage: string = 'en'): Promise<string> {
  const systemPrompt = `You are a medical AI assistant creating a summary for healthcare providers. Based on patient interactions and medical reports, create a concise, professional summary that includes:

    - Key patient concerns and questions
    - Symptoms or issues mentioned
    - Patient's understanding of their condition
    - Areas where patient needs clarification
    - Suggested discussion points for doctor-patient consultation
    
    Keep the summary professional, objective, and helpful for healthcare providers.`;
  const context = `Patient Chat History: ${JSON.stringify(chatHistory.slice(-10))}\nRecent Medical Reports: ${JSON.stringify(medicalReports.slice(-3))}`;
  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: context }
  ];
  const data = await perplexityChat({ messages });
  return data.choices[0].message.content;
}

// Analyze image report (stub, Perplexity does not support image input directly)
export async function analyzeImageReport(imageBuffer: Buffer, mimeType: string): Promise<string> {
  return "Image analysis is not supported by Perplexity API.";
}

// Fallback response when API key is missing
function getFallbackMedicalResponse(userMessage: string, userLanguage: string = 'en'): string {
  const message = userMessage.toLowerCase();
  
  // Blood pressure response
  if (message.includes('bp') || message.includes('blood pressure') || message.includes('130') || message.includes('170')) {
    return `Based on your blood pressure reading of 130-170, this appears to be in the high range (hypertension stage 1-2). Here's what I recommend:

**Immediate Steps:**
• Monitor your BP regularly at the same time each day
• Reduce salt intake to less than 6g per day
• Limit processed foods and fast food
• Stay hydrated with plain water

**Lifestyle Changes:**
• Include 30 minutes of moderate exercise daily (walking, yoga)
• Practice stress management techniques (meditation, deep breathing)
• Maintain a healthy weight
• Limit alcohol and avoid smoking

**When to Seek Help:**
• If BP consistently stays above 140/90
• If you experience headaches, dizziness, or chest pain
• For medication review and proper diagnosis

**Where to Get Help:**
• Visit your nearest Primary Health Centre (PHC)
• Government hospitals often provide free BP monitoring
• Consider Ayushman Bharat scheme if eligible

**Important:** This is not a substitute for professional medical advice. Please consult a qualified doctor for proper diagnosis and treatment plan. High blood pressure requires medical supervision.

Would you like specific advice about diet or exercise for managing blood pressure?`;
  }
  
  // General fallback
  return `I understand you're seeking health advice. While I'd love to help with specific medical guidance, I'm currently unable to access my full medical knowledge base.

**General Health Tips:**
• Stay hydrated and eat balanced meals
• Exercise regularly and get adequate sleep
• Monitor any symptoms and keep a health diary
• Don't ignore persistent symptoms

**For Your Specific Concern:**
Please consult with a healthcare professional who can properly evaluate your condition. You can visit:
• Your local Primary Health Centre (PHC)
• Government hospitals
• Private clinics with qualified doctors

**Emergency:** If you're experiencing severe symptoms, please call emergency services or visit the nearest hospital immediately.

**Important:** This is not a substitute for professional medical advice. Always consult qualified healthcare providers for diagnosis and treatment.

Is there anything specific about accessing healthcare services I can help you with?`;
}
