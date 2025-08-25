import OpenAI from "openai";
import type { CSVData, AIResponse, VisualizationData } from "../../types";
import { getAIApiKey } from "../../utils/env";

export class OpenAIResponseService {
  private static instance: OpenAIResponseService | null = null;
  private openai: OpenAI;
  private uploadedFileId: string | null = null;
  private conversationHistory: Array<{
    role: "user" | "assistant" | "system";
    content: string;
  }> = [];

  constructor(apiKey: string) {
    this.openai = new OpenAI({
      apiKey,
      dangerouslyAllowBrowser: true,
    });
  }

  public static resetInstance(): void {
    OpenAIResponseService.instance = null;
  }

  async initializeWithCSV(
    csvContent: string,
    filename: string
  ): Promise<{ success: boolean }> {
    try {
      // Upload the CSV file to OpenAI
      const file = new File([csvContent], filename, { type: "text/csv" });
      const uploadedFile = await this.openai.files.create({
        file: file,
        purpose: "user_data",
      });
      this.uploadedFileId = uploadedFile.id;

      // Initialize conversation with system message
      this.conversationHistory = [
        {
          role: "system",
          content: `You are an expert data analyst and pro python coder to achieve data analysis task.
            You have access to a CSV file that has been uploaded. Use the uploaded CSV file for your analysis.
            
            Your output should always be in this format:
            {
              message: response string to user questions or summary of data analysis task,
              type: null|'table'|'chart',
              data: data based on the type. If it's a table, provide the data in this format "{columns: [{field: attribute name of the column in data,headerName: label of the header, type: string|number}], data: data object array, make sure no attribute data contains dot character}. If it's graph or chart, provide data according to recharts node library (we only support chart type: bar|line|area|pie).
            }
            
            Always respond with valid JSON in the specified format. Analyze the CSV data provided and respond accordingly.`,
        },
      ];

      return { success: true };
    } catch (error) {
      console.error("Failed to initialize with CSV:", error);
      throw new Error("Failed to initialize OpenAI response service with CSV");
    }
  }

  async sendMessage(message: string): Promise<AIResponse> {
    if (!this.uploadedFileId) {
      throw new Error("CSV file must be uploaded first");
    }

    try {
      // Add user message to conversation history
      this.conversationHistory.push({
        role: "user",
        content: message,
      });

      // Create chat completion - Note: Chat Completions API doesn't support code_interpreter
      // The file will be referenced in the system message instead
      const completion = await this.openai.responses.create({
        model: "gpt-4o",
        input: [...this.conversationHistory],
        temperature: 0.5,
        tools: [
          {
            type: "code_interpreter",
            container: {
              type: "auto",
              file_ids: [this.uploadedFileId],
            },
          },
        ],
      });

      const assistantMessage = completion.choices[0]?.message?.content;

      if (!assistantMessage) {
        throw new Error("No response from OpenAI");
      }

      // Add assistant response to conversation history
      this.conversationHistory.push({
        role: "assistant",
        content: assistantMessage,
      });

      // Try to parse JSON response format
      let parsedResponse;
      try {
        // Look for JSON in the response
        const jsonMatch = assistantMessage.match(/\{[\s\S]*\}/);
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
        content: parsedResponse?.message || assistantMessage.trim(),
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
    // If we have CSV content and filename but not initialized, initialize first
    if (csvContent && filename && !this.uploadedFileId) {
      await this.initializeWithCSV(csvContent, filename);
    }

    return this.sendMessage(message);
  }

  // Clear the session and reset conversation
  clearSession() {
    this.uploadedFileId = null;
    this.conversationHistory = [];
  }

  // Get conversation history
  getConversationHistory(): Array<{
    role: "user" | "assistant" | "system";
    content: string;
  }> {
    return this.conversationHistory;
  }

  // Check if session is initialized
  isSessionInitialized(): boolean {
    return !!this.uploadedFileId;
  }

  // Get uploaded file ID
  getUploadedFileId(): string | null {
    return this.uploadedFileId;
  }
}

const openaiResponseService = new OpenAIResponseService(getAIApiKey() || "");
export default openaiResponseService;
