import OpenAI from "openai";
import type { CSVData, AIResponse, VisualizationData } from "../../types";
import { getAIApiKey } from "../../utils/env";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, type LanguageModel } from "ai";
import { googleTools } from "@ai-sdk/google/internal";

export class AIMultiModelService {
  private model: LanguageModel;

  constructor(apiKey: string, model = "gemini-2.5-flash") {
    const google = createGoogleGenerativeAI({ apiKey });
    this.model = google(model);
  }

  public static resetInstance(): void {}

  async initializeAssistantAndThread(
    csvContent: string,
    filename: string
  ): Promise<void> {}

  async sendMessage(message: string): Promise<AIResponse> {
    const result = await generateText({
      model: this.model,
      tools: {
        code_execution: googleTools.codeExecution({}),
        // url_context: googleTools.urlContext({}),
      },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: message,
            },
            // {
            //   type: 'file',
            //   data: await readFile('./invoice.pdf'),
            //   mimeType: 'application/pdf',
            // },
          ],
        },
      ],
      activeTools: [
        "code_execution",
        //  "url_context"
      ], // without this, the tools are not properly used
    });

    console.log("result", result);

    return {
      content: result.text,
    };
  }

  isSessionInitialized(): boolean {
    return true;
  }

  // Clear the uploaded file reference and reset thread when switching datasets
  clearSession() {}
}
