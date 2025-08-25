import type { AIResponse } from "../types";

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

interface InitializeSessionResponse {
  sessionId: string;
  response: AIResponse;
}

class BackendApiService {
  private baseUrl: string;
  private sessionId: string | null = null;

  constructor() {
    this.baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3001";
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}/api${endpoint}`;

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const data: ApiResponse<T> = await response.json();

    if (!data.success) {
      throw new Error(data.error || "API request failed");
    }

    return data.data as T;
  }

  async initializeAssistantAndThread(
    csvContent: string,
    filename: string
  ): Promise<AIResponse> {
    const result = await this.makeRequest<InitializeSessionResponse>(
      "/ai/initialize",
      {
        method: "POST",
        body: JSON.stringify({
          csvContent,
          filename,
        }),
      }
    );

    this.sessionId = result.sessionId;
    return result.response;
  }

  async sendMessage(message: string): Promise<AIResponse> {
    if (!this.sessionId) {
      throw new Error("Session not initialized. Please load a CSV file first.");
    }

    return this.makeRequest<AIResponse>("/ai/message", {
      method: "POST",
      body: JSON.stringify({
        message,
        sessionId: this.sessionId,
      }),
    });
  }

  isSessionInitialized(): boolean {
    return this.sessionId !== null;
  }

  async clearSession(): Promise<void> {
    if (this.sessionId) {
      try {
        await this.makeRequest(`/ai/session/${this.sessionId}`, {
          method: "DELETE",
        });
      } catch (error) {
        console.warn("Failed to clear backend session:", error);
      }
      this.sessionId = null;
    }
  }

  async checkSessionStatus(): Promise<{
    exists: boolean;
    initialized: boolean;
  }> {
    if (!this.sessionId) {
      return { exists: false, initialized: false };
    }

    try {
      return await this.makeRequest<{ exists: boolean; initialized: boolean }>(
        `/ai/session/${this.sessionId}/status`
      );
    } catch (error) {
      console.warn("Failed to check session status:", error);
      return { exists: false, initialized: false };
    }
  }

  // Static method to reset instance (for compatibility with existing code)
  public static resetInstance(): void {
    // This method exists for compatibility but doesn't need to do anything
    // since we're using a stateless backend approach
  }
}

export default BackendApiService;
