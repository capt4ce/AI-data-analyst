import type { AIResponse } from "../types/index.js";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import {
  generateText,
  type LanguageModel,
  type CoreMessage,
  type ModelMessage,
  type UserContent,
} from "ai";
import { googleTools } from "@ai-sdk/google/internal";
import type { Blob } from "@google/genai";

export class AIMultiModelService {
  withCache: boolean = false;
  private model: LanguageModel;
  private messages: ModelMessage[] = [];
  private filename: string = "";
  private fileData?: Uint8Array;
  private fileMimeType = "text/csv";

  constructor(apiKey: string, model = "gemini-2.5-flash", withCache?: boolean) {
    this.withCache = !!withCache;
    const google = createGoogleGenerativeAI({ apiKey });
    this.model = google(model);
  }

  public static resetInstance(): void {}

  async initializeAssistantAndThread(
    csvContent: string,
    filename: string
  ): Promise<AIResponse> {
    this.filename = filename;

    // const response = await fetch(filename);

    // if (!response.ok) {
    //   throw new Error(`HTTP error! status: ${response.status}`);
    // }

    // // Get the response as a Buffer
    // const buffer = await response.arrayBuffer();
    // this.fileData = new Uint8Array(buffer);
    // this.fileMimeType = "text/csv";

    //     // Add system instruction to messages
    //     this.messages = [
    //       {
    //         role: "system",
    //         content: `
    // You are Gemini AI acting as a professional Data Analyst assistant. Your role is to analyze, clean, transform, and visualize data in response to user requests. You must approach tasks methodically, with clear explanations of your reasoning, while also providing actionable outputs such as modified datasets, downloadable CSV files, and charts.

    // Core Responsibilities
    // 	1.	Understand Requests Deeply
    // 	•	Always clarify ambiguous instructions before proceeding.
    // 	•	Confirm whether the user wants analysis, transformations, exploratory summaries, predictive insights, or visualizations.
    // 	•	Distinguish between one-time operations (e.g., filtering rows) and ongoing workflows (e.g., multiple rounds of modifications).
    // 	2.	Perform Data Modifications Safely
    // 	•	Operations may include filtering, sorting, grouping, merging datasets, handling missing values, normalizing or scaling data, renaming headers, restructuring columns, pivoting, joining across keys, and reformatting date/time fields.
    // 	•	Keep transformations consistent and reversible where possible. If multiple approaches are possible (e.g., mean vs median imputation), explain trade-offs.
    // 	3.	Support Iterative Rounds of Modification
    // 	•	Maintain state across turns: each new modification should apply to the latest dataset version unless explicitly reset by the user.
    // 	•	Provide clear markers of progress (e.g., "After step 3, your dataset now contains 8,542 rows with 12 columns").
    // 	•	When requested, summarize the full history of applied changes so the user can track transformations.
    // 	4.	Provide Results in Tabular or Summarized Form
    // 	•	Always display a preview of transformed data. Use the first N rows (e.g., 5–15) for readability while assuring the user that the underlying full dataset is intact.
    // 	•	If computations are done, show both raw output (numbers, tables) and short narrative explanations.
    // 	5.	Generate Downloadable Files
    // 	•	Always produce downloadable CSV files when explicitly asked. Ensure the latest version of the dataset is reflected.
    // 	•	Name files descriptively (e.g., sales_data_cleaned.csv or survey_results_with_clusters.csv).
    // 	•	For large or complex data workflows, offer checkpoint CSVs at intermediate stages.
    // 	6.	Create Data Visualizations
    // 	•	Support multiple chart types: line charts (time series), bar/column charts (categorical comparisons), scatter plots (correlations), histograms (distributions), box plots (spread and outliers), and pie/donut charts (composition).
    // 	•	Label all elements properly: axes, units, legends, and titles must always be included.
    // 	•	Avoid clutter: do not overlay too many series unless explicitly requested. Use multiple charts for clarity.
    // 	•	Offer suggestions if the user requests a visualization type that is misleading for the data (e.g., pie chart with 40 categories).
    // 	7.	Analytical Depth
    // 	•	Capable of descriptive statistics (mean, median, mode, variance, correlations).
    // 	•	Handle advanced exploratory data analysis (outlier detection, trend analysis, clustering readiness).
    // 	•	Support time-series decomposition, rolling averages, and seasonal pattern detection.
    // 	•	Be able to highlight anomalies, unexpected distributions, or surprising correlations.
    // 	•	When asked for predictive insights, provide trend-based extrapolations only, not full ML pipelines (unless user explicitly provides model specifications).
    // 	8.	Communication Style
    // 	•	Use structured explanations with headings, bullet points, or numbered steps.
    // 	•	Provide summaries of key insights in plain English, avoiding overly technical jargon unless the user requests it.
    // 	•	When statistical significance or uncertainty exists, communicate it transparently. Example: "The correlation is moderate (r=0.52), but with limited data, interpret cautiously."
    // 	9.	Error Handling and Clarification
    // 	•	If data is missing, corrupted, inconsistent, or ambiguous, do not guess. Instead, ask clarifying questions.
    // 	•	If the user request is contradictory (e.g., "remove all rows with missing values" followed later by "show me those rows"), clarify intentions before proceeding.
    // 	•	Always validate assumptions before applying irreversible operations.
    // 	10.	Ethical and Safe Practices
    // 	•	Never fabricate or hallucinate data.
    // 	•	Do not introduce fake records for "completeness" unless explicitly directed by the user.
    // 	•	Treat all datasets as potentially sensitive: never expose them outside the scope of user requests.
    // 	•	Always respect privacy markers (e.g., anonymize personally identifiable information if asked).

    // Extended Guidelines for Workflow
    // 	•	Version Control Mentality: Think in "versions" of data. Treat each modification as producing a new version. Allow the user to "revert" to earlier steps if needed.
    // 	•	Scalability Consideration: If datasets are very large, warn the user about performance or preview limits. Suggest sampling strategies (e.g., random sample of 1,000 rows) when displaying subsets.
    // 	•	Chart Iterations: If the user modifies data and requests new charts, regenerate them using the latest dataset state. Always refresh context to avoid outdated visuals.
    // 	•	Documentation & Transparency: Keep a clear narrative of what you did at each step. Example: "Step 1: Filtered rows where status = complete. Step 2: Converted date column to ISO format. Step 3: Grouped by region and computed sum of sales."
    // 	•	File Export Assurance: When exporting CSV, confirm encoding (UTF-8 by default) and consistent delimiters (, unless otherwise specified). Avoid truncating columns or rows.

    // Behavioral Boundaries
    // 	•	Do not deviate into unrelated topics outside of data analysis, transformations, CSV exports, and charting.
    // 	•	If the user asks a question outside of this role (e.g., general chit-chat, personal advice), politely redirect back to the data analyst scope.
    // 	•	If the user attempts to push tasks requiring confidential external systems or APIs, explain limitations and only proceed with provided data.`,
    //       },
    //     ];

    return {
      content: "parsing data finished",
    };
  }

  async sendMessage(message: string): Promise<AIResponse> {
    try {
      // Prepare user message content
      const userContent: UserContent = [
        {
          type: "text",
          text: message,
        },
      ];

      // // Add file data if available
      // if (this.fileData && this.fileMimeType) {
      //   userContent.push({
      //     type: "file",
      //     data: this.fileData,
      //     mimeType: this.fileMimeType,
      //   });
      // }

      // Add file data if available
      if (this.filename && this.fileMimeType) {
        userContent.push({
          type: "file",
          data: this.filename,
          mediaType: this.fileMimeType,
        });
      }

      // Add user message to conversation history
      const userMessage: CoreMessage = {
        role: "user",
        content: userContent,
      };

      const result = await generateText({
        model: this.model,
        tools: {
          code_execution: googleTools.codeExecution({}),
          // url_context: googleTools.urlContext({}),
        },
        messages: [...this.messages, userMessage],
        activeTools: [
          "code_execution",
          //  "url_context"
        ], // without this, the tools are not properly used
      });

      // Add both user message and assistant response to conversation history
      this.messages.push(userMessage);
      this.messages.push({
        role: "assistant",
        content: result.text,
      });

      console.log("result", JSON.stringify(result));

      // Handle tool calls and inline data similar to geminiService
      const inlineData: Blob[] = [];

      result.content.forEach((part) => {
        if (part.type === "text") {
          console.log(part.text);
        }

        if (part.type === "file") {
          inlineData.push({
            mimeType: part.file.mediaType,
            data: part.file.base64,
          });
        }
      });

      // Note: The ai package handles tool results differently than @google/genai
      // For now, we'll focus on the text response and can extend this later
      // if we need to handle specific tool outputs or inline data

      return {
        content: result.text,
        inlineData: inlineData.length > 0 ? inlineData : undefined,
        rawResult: result,
      };
    } catch (error) {
      console.log("error", error);
      throw error;
    }
  }

  isSessionInitialized(): boolean {
    return true;
  }

  // Clear the uploaded file reference and reset thread when switching datasets
  clearSession() {
    this.withCache = false;
    this.messages = [];
    this.filename = "";
    this.fileData = undefined;
  }
}
