import { Router, type Request, type Response } from "express";
import { AIServiceManager } from "../services/aiServiceManager.js";
import type {
  InitializeSessionRequest,
  SendMessageRequest,
  ApiResponse,
  AIResponse,
} from "../types/index.js";
import { v4 as uuidv4 } from "uuid";

const router = Router();

// Initialize AI session
router.post("/initialize", async (req: Request, res: Response) => {
  try {
    const { csvContent, filename }: InitializeSessionRequest = req.body;
    const apiKey = process.env.AI_API_KEY;
    console.log("apiKey", apiKey);

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        error: "AI API key not configured",
      } as ApiResponse);
    }

    if (!filename) {
      return res.status(400).json({
        success: false,
        error: "Filename is required",
      } as ApiResponse);
    }

    const sessionId = uuidv4();
    const aiService = AIServiceManager.createSession(sessionId, apiKey);

    const response = await aiService.initializeAssistantAndThread(
      csvContent,
      filename
    );

    res.json({
      success: true,
      data: {
        sessionId,
        response,
      },
    } as ApiResponse<{ sessionId: string; response: AIResponse }>);
  } catch (error) {
    console.error("Error initializing AI session:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    } as ApiResponse);
  }
});

// Send message to AI
router.post("/message", async (req: Request, res: Response) => {
  try {
    const { message, sessionId }: SendMessageRequest = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: "Message is required",
      } as ApiResponse);
    }

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: "Session ID is required",
      } as ApiResponse);
    }

    const aiService = AIServiceManager.getSession(sessionId);
    if (!aiService) {
      return res.status(404).json({
        success: false,
        error: "Session not found. Please initialize a new session.",
      } as ApiResponse);
    }

    const response = await aiService.sendMessage(message);

    res.json({
      success: true,
      data: response,
    } as ApiResponse<AIResponse>);
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    } as ApiResponse);
  }
});

// Clear AI session
router.delete("/session/:sessionId", async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: "Session ID is required",
      } as ApiResponse);
    }

    AIServiceManager.clearSession(sessionId);

    res.json({
      success: true,
      data: { message: "Session cleared successfully" },
    } as ApiResponse<{ message: string }>);
  } catch (error) {
    console.error("Error clearing session:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    } as ApiResponse);
  }
});

// Check session status
router.get(
  "/session/:sessionId/status",
  async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({
          success: false,
          error: "Session ID is required",
        } as ApiResponse);
      }

      const exists = AIServiceManager.hasSession(sessionId);
      const aiService = AIServiceManager.getSession(sessionId);

      res.json({
        success: true,
        data: {
          exists,
          initialized: exists ? aiService?.isSessionInitialized() : false,
        },
      } as ApiResponse<{ exists: boolean; initialized: boolean }>);
    } catch (error) {
      console.error("Error checking session status:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      } as ApiResponse);
    }
  }
);

export default router;
