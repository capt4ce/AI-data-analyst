import OpenAI from "openai";
import type { CSVData, AIResponse, VisualizationData } from "../../types";
import { getAIApiKey } from "../../utils/env";

export class OpenAIService {
  private static instance: OpenAIService | null = null;
  private openai: OpenAI;
  private assistantId: string | null = null;
  private threadId: string | null = null;
  private uploadedFileId: string | null = null;

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true,
    });
  }

  public static resetInstance(): void {
    OpenAIService.instance = null;
  }

  async initializeAssistantAndThread(
    csvContent: string,
    filename: string
  ): Promise<{ assistantId: string; threadId: string }> {
    try {
      // Upload the CSV file to OpenAI
      const file = new File([csvContent], filename, { type: "text/csv" });
      const uploadedFile = await this.openai.files.create({
        file: file,
        purpose: "assistants",
      });
      this.uploadedFileId = uploadedFile.id;

      // Create or get assistant
      if (!this.assistantId) {
        const assistant = await this.openai.beta.assistants.create({
          name: "CSV Data Analyzer",
          instructions: `You are an expert data analyst and pro python coder to achieve data analysis task.
            You have access to a CSV file that has been uploaded. Use the uploaded CSV file for your analysis.
            
            Your output should always be in this format:
            {
              message: response string to user questions or summary of data analysis task,
              type: null|'table'|'chart',
              data: data based on the type. If it's a table, provide the data in this format "{columns: [{field: attribute name of the column in data,headerName: label of the header, type: string|number}], data: data object array, make sure no attribute data contains dot character}. If it's graph or chart, provide data according to recharts node library (we only support chart type: bar|line|area|pie).
            }`,
          model: "gpt-4o",
          tools: [{ type: "code_interpreter" }],
          tool_resources: {
            code_interpreter: {
              file_ids: [this.uploadedFileId],
            },
          },
          temperature: 0.5,
        });
        this.assistantId = assistant.id;
      }

      // Create a new thread
      const thread = await this.openai.beta.threads.create();
      this.threadId = thread.id;

      return {
        assistantId: this.assistantId,
        threadId: this.threadId,
      };
    } catch (error) {
      console.error("Failed to initialize assistant and thread:", error);
      throw new Error("Failed to initialize OpenAI assistant and thread");
    }
  }

  async sendMessage(message: string): Promise<AIResponse> {
    if (!this.threadId || !this.assistantId) {
      throw new Error("Assistant and thread must be initialized first");
    }

    try {
      // Add message to thread
      await this.openai.beta.threads.messages.create(this.threadId, {
        role: "user",
        content: message,
      });

      // Run the assistant
      const run = await this.openai.beta.threads.runs.create(this.threadId, {
        assistant_id: this.assistantId,
      });

      // Wait for completion
      let runStatus = await this.openai.beta.threads.runs.retrieve(run.id, {
        thread_id: this.threadId,
      });

      while (
        runStatus.status === "queued" ||
        runStatus.status === "in_progress"
      ) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        runStatus = await this.openai.beta.threads.runs.retrieve(run.id, {
          thread_id: this.threadId,
        });
      }

      if (runStatus.status === "failed") {
        throw new Error(
          `Assistant run failed: ${
            runStatus.last_error?.message || "Unknown error"
          }`
        );
      }

      // Get the assistant's response
      const messages = await this.openai.beta.threads.messages.list(
        this.threadId
      );
      const lastMessage = messages.data[0];
      console.log("messages", messages);

      if (lastMessage.role !== "assistant") {
        throw new Error("No assistant response found");
      }

      // Extract text content
      let textContent = "";
      for (const content of lastMessage.content) {
        if (content.type === "text") {
          textContent += content.text.value;
        }
      }

      // Try to parse JSON response format
      let parsedResponse;
      try {
        // Look for JSON in the response
        const jsonMatch = textContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResponse = JSON.parse(jsonMatch[0]);
        }
      } catch (error) {
        console.warn("Failed to parse JSON response, using raw text");
      }

      // Create visualization data if available
      let visualization: VisualizationData | undefined;
      if (parsedResponse && parsedResponse.type && parsedResponse.data) {
        if (parsedResponse.type === "chart") {
          visualization = {
            type: "chart",
            chartType: parsedResponse.chartType || "bar", // Default chart type
            data: parsedResponse.data,
            config: {
              title: "Data Visualization",
              description: "Generated from CSV data",
            },
          };
        } else if (parsedResponse.type === "table") {
          visualization = {
            type: "table",
            data: parsedResponse.data.data || parsedResponse.data,
            config: {
              title: "Data Table",
              description: "Generated from CSV data",
            },
          };
        }
      }

      return {
        content: parsedResponse?.message || textContent.trim(),
        visualization,
      };
    } catch (error) {
      console.error("OpenAI API error:", error);
      if (error instanceof Error) {
        throw new Error(`AI analysis failed: ${error.message}`);
      }
      throw new Error("AI analysis failed: Unknown error");
    }
  }

  // Legacy method for backward compatibility - now just calls sendMessage
  async analyzeData(
    message: string,
    csvData: CSVData,
    conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
    csvContent?: string,
    filename?: string
  ): Promise<AIResponse> {
    // If we have CSV content and filename but no thread, initialize first
    if (csvContent && filename && !this.threadId) {
      await this.initializeAssistantAndThread(csvContent, filename);
    }

    return this.sendMessage(message);
  }

  // Clear the uploaded file reference and reset thread when switching datasets
  clearSession() {
    this.uploadedFileId = null;
    this.threadId = null;
    this.assistantId = null;
  }

  // Get current thread ID
  getThreadId(): string | null {
    return this.threadId;
  }

  // Get current assistant ID
  getAssistantId(): string | null {
    return this.assistantId;
  }

  // Check if session is initialized
  isSessionInitialized(): boolean {
    return !!(this.threadId && this.assistantId);
  }
}

const aiService = new OpenAIService(getAIApiKey() || "");
export default aiService;
