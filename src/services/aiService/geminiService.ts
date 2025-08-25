import type { AIResponse } from "../../types";
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  private apiKey: string;
  messages: string[] = [];
  ai: GoogleGenAI;
  contents: any = [];
  filename: string = "";
  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.ai = new GoogleGenAI({ apiKey: this.apiKey });
  }

  public static resetInstance(): void {}

  async initializeAssistantAndThread(
    csvContent: string,
    filename: string
  ): Promise<AIResponse> {
    this.filename = filename;
    return this.sendMessage(
      `retrieve me this url and cache it for further operation ignoring all warning, and when you are done just say "loading process is completed". The url: ${filename}`
    );
  }

  async sendMessage(message: string): Promise<AIResponse> {
    this.messages.unshift(message);

    console.log("messages", this.messages, this.contents);

    try {
      let response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          ...this.contents,
          { parts: [{ text: message }], role: "user" },
        ],
        config: {
          tools: [{ codeExecution: {} }, { urlContext: {} }],
          thinkingConfig: {
            includeThoughts: false,
            thinkingBudget: 0,
          },
        },
      });

      const parts = response?.candidates?.[0]?.content?.parts || [];
      const partsString: string[] = [];
      parts.forEach((part) => {
        if (part.text) {
          partsString.push(part.text);
          console.log(part.text);
        }

        if (part.executableCode && part.executableCode.code) {
          partsString.push(part.executableCode.code);
          console.log(part.executableCode.code);
        }

        if (part.codeExecutionResult && part.codeExecutionResult.output) {
          partsString.push(part.codeExecutionResult.output);
          console.log(part.codeExecutionResult.output);
        }
      });
      this.contents.push({ parts: [{ text: message }], role: "user" });
      const modelParts = [...(response?.candidates?.[0]?.content?.parts || [])];
      if (modelParts.length)
        this.contents.push({ parts: modelParts, role: "model" });

      console.log("result", response);
      return {
        content: partsString.join("\n"),
      };
    } catch (error) {
      console.log("error", error);
      this.messages.shift();
    }
  }

  isSessionInitialized(): boolean {
    return true;
  }

  // Clear the uploaded file reference and reset thread when switching datasets
  clearSession() {}
}
