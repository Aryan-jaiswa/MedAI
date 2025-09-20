  // (moved inside registerRoutes)
import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { analyzeMedicalReport, generateHealthSuggestions, analyzeImageReport, translateText, getMedicalAdvice, generateDoctorSummary } from "./services/perplexity";
import { insertMedicalReportSchema, insertChatMessageSchema } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and images are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  const defaultUserId = "default-user-id";

  // Serve uploaded file (if stored as buffer in DB, or from disk if path is stored)
  app.get("/api/reports/file/:id", async (req, res) => {
    try {
      const report = await storage.getMedicalReport(req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      // If you store the file buffer in DB, send it directly (for demo, send dummy PDF/image)
      // If you store file path, use res.sendFile(path)
      // Here, just send a placeholder response
      res.status(501).json({ message: "File serving not implemented. Store file buffer or path in DB and use res.sendFile or res.type().send() here." });
    } catch (error) {
      console.error("Error serving file:", error);
      res.status(500).json({ message: "Failed to serve file" });
    }
  });

  // Get user stats
  app.get("/api/stats", async (req, res) => {
    try {
      const reports = await storage.getMedicalReportsByUserId(defaultUserId);
      const conversations = await storage.getChatMessagesByUserId(defaultUserId);
      const suggestions = await storage.getHealthSuggestionsByUserId(defaultUserId);

      const stats = {
        reportsAnalyzed: reports.length,
        conversations: Math.floor(conversations.length / 2), // Divide by 2 since we store both user and assistant messages
        healthScore: "85%",
        nextCheckup: "Dec 15",
        unreadSuggestions: suggestions.filter(s => s.isRead === "false").length
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Upload and analyze medical report
  app.post("/api/reports/upload", upload.single('report'), async (req, res) => {
    try {
      console.log('req.file:', req.file); // Debug log
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      let extractedText = "";

      // Extract text based on file type
      if (req.file.mimetype === 'application/pdf') {
        extractedText = `PDF Report uploaded: ${req.file.originalname}. Processing with AI for content extraction.`;
      } else if (req.file.mimetype.startsWith('image/')) {
        extractedText = await analyzeImageReport(req.file.buffer, req.file.mimetype);
      }

      const reportData = insertMedicalReportSchema.parse({
        userId: defaultUserId,
        fileName: req.file.originalname,
        originalContent: extractedText,
      });

      const report = await storage.createMedicalReport(reportData);

      // Analyze with Gemini AI in background
      try {
        const analysis = await analyzeMedicalReport(extractedText);
        await storage.updateMedicalReport(report.id, {
          simplifiedContent: analysis.simplifiedContent,
          analysisData: analysis.analysisData,
          status: "completed"
        });

        // Generate health suggestions based on the new report
        const userReports = await storage.getMedicalReportsByUserId(defaultUserId);
        const chatHistory = await storage.getChatMessagesByUserId(defaultUserId);
        const suggestions = await generateHealthSuggestions(userReports, chatHistory);

        for (const suggestion of suggestions) {
          await storage.createHealthSuggestion({
            userId: defaultUserId,
            title: suggestion.title,
            description: suggestion.description,
            priority: suggestion.priority,
            confidence: suggestion.confidence,
            category: suggestion.category,
          });
        }
      } catch (analysisError) {
        console.error("Error analyzing report:", analysisError);
        await storage.updateMedicalReport(report.id, { status: "failed" });
      }

      res.json(report);
    } catch (error) {
      console.error("Error uploading report:", error);
      res.status(500).json({ message: "Failed to upload report" });
    }
  });

  // Get medical reports
  app.get("/api/reports", async (req, res) => {
    try {
      const reports = await storage.getMedicalReportsByUserId(defaultUserId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  // Get specific medical report
  app.get("/api/reports/:id", async (req, res) => {
    try {
      const report = await storage.getMedicalReport(req.params.id);
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      res.json(report);
    } catch (error) {
      console.error("Error fetching report:", error);
      res.status(500).json({ message: "Failed to fetch report" });
    }
  });

  // Chat with AI
  app.post("/api/chat", async (req, res) => {
    try {
      // Detailed logging of incoming request
      console.log("=== /api/chat INCOMING REQUEST (NEW VERSION) ===");
      console.log("Request body:", JSON.stringify(req.body, null, 2));
      console.log("Request headers:", JSON.stringify(req.headers, null, 2));
      console.log("Timestamp:", new Date().toISOString());
      
      const { message, language = "en" } = req.body;
      if (!message) {
        console.log("❌ Bad Request: Missing message field");
        return res.status(400).json({ message: "Message is required" });
      }

      console.log("✅ Request validation passed");
      console.log("Processing message:", message);
      console.log("Language:", language);

      // Save user message
      const userMessage = await storage.createChatMessage({
        userId: defaultUserId,
        message: message,
        type: "user",
        language: language
      });
      console.log("✅ User message saved to database");

      // Get chat history for context
      const chatHistory = await storage.getChatMessagesByUserId(defaultUserId);
      console.log("✅ Retrieved chat history, messages count:", chatHistory.length);

      // Get AI response from external API with detailed error handling
      let aiResponse;
      try {
        console.log("🚀 Calling external AI API (Perplexity)...");
        const startTime = Date.now();
        
        aiResponse = await getMedicalAdvice(message, chatHistory, language);
        
        const endTime = Date.now();
        console.log("✅ AI API call successful");
        console.log("Response time:", `${endTime - startTime}ms`);
        console.log("AI Response type:", typeof aiResponse);
        console.log("AI Response length:", aiResponse?.length || 0);
        console.log("AI Response preview:", aiResponse?.substring(0, 100) + "...");
        console.log("Full AI Response:", aiResponse);
        
      } catch (aiErr: any) {
        // Detailed logging of AI API errors
        console.log("=== EXTERNAL AI API ERROR ===");
        console.error("AI API Error object:", aiErr);
        console.error("Error type:", typeof aiErr);
        console.error("Error constructor:", aiErr?.constructor?.name);
        
        // Check if it's an axios error
        if (aiErr?.response) {
          console.error("❌ AI API HTTP Error Details:");
          console.error("Status:", aiErr.response.status);
          console.error("Status Text:", aiErr.response.statusText);
          console.error("Response Headers:", JSON.stringify(aiErr.response.headers, null, 2));
          console.error("Response Data:", JSON.stringify(aiErr.response.data, null, 2));
          
          // Handle specific HTTP status codes from external API
          const apiStatus = aiErr.response.status;
          const apiData = aiErr.response.data;
          
          if (apiStatus === 400) {
            console.log("🔄 Forwarding 400 Bad Request from AI API to frontend");
            return res.status(400).json({ 
              message: "Bad request to AI API", 
              details: apiData?.error || apiData?.message || "The AI service rejected the request",
              apiError: apiData
            });
          } else if (apiStatus === 401) {
            console.log("🔄 AI API Authentication Error");
            return res.status(500).json({ 
              message: "AI service authentication error", 
              details: "There's an issue with the AI service configuration"
            });
          } else if (apiStatus === 429) {
            console.log("🔄 AI API Rate Limit Exceeded");
            return res.status(429).json({ 
              message: "AI service quota exceeded. Please try again later.",
              details: apiData?.error || "Rate limit reached"
            });
          } else if (apiStatus === 403) {
            console.log("🔄 AI API Forbidden");
            return res.status(500).json({ 
              message: "AI service access denied", 
              details: "The AI service refused the request"
            });
          } else if (apiStatus >= 500) {
            console.log("🔄 AI API Server Error");
            return res.status(502).json({ 
              message: "AI service is temporarily unavailable", 
              details: "The AI service is experiencing issues"
            });
          } else {
            console.log("🔄 Other AI API HTTP Error");
            return res.status(500).json({ 
              message: "Unexpected error from AI service", 
              details: `AI API returned status ${apiStatus}`,
              apiError: apiData
            });
          }
        } else if (aiErr?.request) {
          // Network error (no response received)
          console.error("❌ AI API Network Error:");
          console.error("Request was made but no response received");
          console.error("Request details:", aiErr.request);
          
          return res.status(503).json({ 
            message: "Cannot reach AI service", 
            details: "Network error - AI service may be down"
          });
        } else {
          // Other error (setup, parsing, etc.)
          console.error("❌ AI API Setup/Other Error:");
          console.error("Error message:", aiErr.message);
          console.error("Error stack:", aiErr.stack);
          
          return res.status(500).json({ 
            message: "AI service error", 
            details: aiErr.message || "Unknown error occurred with AI service"
          });
        }
      }

      // Save AI response
      const assistantMessage = await storage.createChatMessage({
        userId: defaultUserId,
        message: aiResponse,
        type: "assistant",
        language: language
      });
      console.log("✅ AI response saved to database");

      const response = {
        userMessage,
        assistantMessage: { ...assistantMessage, message: aiResponse }
      };
      
      console.log("✅ Sending successful response to frontend");
      console.log("=== /api/chat REQUEST COMPLETE ===");
      res.json(response);
      
    } catch (error: any) {
      // Catch-all for any other errors (database, parsing, etc.)
      console.log("=== GENERAL ERROR IN /api/chat ===");
      console.error("General error details:", error);
      console.error("Error type:", typeof error);
      console.error("Error constructor:", error?.constructor?.name);
      console.error("Error message:", error?.message);
      console.error("Error stack:", error?.stack);
      console.error("Original request body:", JSON.stringify(req.body, null, 2));
      
      const errorMessage = error?.message || String(error) || "Unknown error";
      
      res.status(500).json({ 
        message: "Internal server error", 
        details: "An unexpected error occurred while processing your request",
        error: errorMessage
      });
    }
  });

  // Get chat history
  app.get("/api/chat/history", async (req, res) => {
    try {
      const chatHistory = await storage.getChatMessagesByUserId(defaultUserId);
      res.json(chatHistory);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  // Get health suggestions
  app.get("/api/suggestions", async (req, res) => {
    try {
      const suggestions = await storage.getHealthSuggestionsByUserId(defaultUserId);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      res.status(500).json({ message: "Failed to fetch suggestions" });
    }
  });

  // Mark suggestion as read
  app.patch("/api/suggestions/:id/read", async (req, res) => {
    try {
      await storage.markSuggestionAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking suggestion as read:", error);
      res.status(500).json({ message: "Failed to mark suggestion as read" });
    }
  });

  // Generate new health suggestions
  app.post("/api/suggestions/generate", async (req, res) => {
    try {
      const userReports = await storage.getMedicalReportsByUserId(defaultUserId);
      const chatHistory = await storage.getChatMessagesByUserId(defaultUserId);
      
      const suggestions = await generateHealthSuggestions(userReports, chatHistory);

      const createdSuggestions = [];
      for (const suggestion of suggestions) {
        const created = await storage.createHealthSuggestion({
          userId: defaultUserId,
          title: suggestion.title,
          description: suggestion.description,
          priority: suggestion.priority,
          confidence: suggestion.confidence,
          category: suggestion.category,
        });
        createdSuggestions.push(created);
      }

      res.json(createdSuggestions);
    } catch (error) {
      console.error("Error generating suggestions:", error);
      res.status(500).json({ message: "Failed to generate suggestions" });
    }
  });

  // Get doctor communications
  app.get("/api/doctor-communications", async (req, res) => {
    try {
      const communications = await storage.getDoctorCommunicationsByUserId(defaultUserId);
      res.json(communications);
    } catch (error) {
      console.error("Error fetching doctor communications:", error);
      res.status(500).json({ message: "Failed to fetch doctor communications" });
    }
  });

  // Generate AI summary for doctor
  app.post("/api/doctor-communications/summary", async (req, res) => {
    try {
      const chatHistory = await storage.getChatMessagesByUserId(defaultUserId);
      const reports = await storage.getMedicalReportsByUserId(defaultUserId);
      
      const summary = await generateDoctorSummary(chatHistory, reports);
      
      res.json({ summary });
    } catch (error) {
      console.error("Error generating doctor summary:", error);
      res.status(500).json({ message: "Failed to generate doctor summary" });
    }
  });

  // Translate text
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, targetLanguage } = req.body;
      
      if (!text || !targetLanguage) {
        return res.status(400).json({ message: "Text and target language are required" });
      }

      const translatedText = await translateText(text, targetLanguage);
      res.json({ translatedText });
    } catch (error) {
      console.error("Error translating text:", error);
      res.status(500).json({ message: "Failed to translate text" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
