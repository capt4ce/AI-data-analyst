import { GeminiService } from "./geminiService.js";
import { AIMultiModelService } from "./AIMultiModelService.js";
import type { AIResponse } from "../types/index.js";

export class AIServiceManager {
  private static instances: Map<string, GeminiService | AIMultiModelService> =
    new Map();

  static createSession(
    sessionId: string,
    apiKey: string,
    serviceType: "gemini" | "multimodel" = "multimodel"
  ): GeminiService | AIMultiModelService {
    let service: GeminiService | AIMultiModelService;

    if (serviceType === "gemini") {
      service = new GeminiService(apiKey);
    } else {
      service = new AIMultiModelService(apiKey, true);
    }

    this.instances.set(sessionId, service);
    return service;
  }

  static getSession(
    sessionId: string
  ): GeminiService | AIMultiModelService | undefined {
    return this.instances.get(sessionId);
  }

  static clearSession(sessionId: string): void {
    const service = this.instances.get(sessionId);
    if (service) {
      service.clearSession();
      this.instances.delete(sessionId);
    }
  }

  static clearAllSessions(): void {
    for (const [sessionId, service] of this.instances) {
      service.clearSession();
    }
    this.instances.clear();
  }

  static hasSession(sessionId: string): boolean {
    return this.instances.has(sessionId);
  }
}
