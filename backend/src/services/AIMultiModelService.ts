import type { AIResponse } from "../types/index.js";
import {
  generateText,
  type LanguageModel,
  type CoreMessage,
  type ModelMessage,
  type UserContent,
  streamText,
  type ToolSet,
  type TextStreamPart,
  assistantModelMessageSchema,
  type ToolResultPart,
  type ToolCallPart,
  type FilePart,
  type TextPart,
} from "ai";
import { googleTools } from "@ai-sdk/google/internal";
import {
  createPartFromUri,
  createUserContent,
  GoogleGenAI,
  type Blob,
  type CachedContent,
  type File,
  type Part,
} from "@google/genai";
import GoogleCustomVercelProvider from "./customVercelProvider/GoogleCustomVercelProvider.js";

const model = "gemini-2.5-flash";

export class AIMultiModelService {
  withCache: boolean = false;
  private model: LanguageModel;
  private messages: ModelMessage[] = [];
  private filename: string = "";
  private fileMimeType = "text/csv";
  private ai: GoogleGenAI;
  private cache: CachedContent | undefined;
  private uploadedFile?: File;

  constructor(apiKey: string, withCache?: boolean) {
    this.withCache = !!withCache;
    this.model = GoogleCustomVercelProvider(apiKey)(model);
    this.ai = new GoogleGenAI({ apiKey: apiKey });
  }

  public static resetInstance(): void {}

  async initializeAssistantAndThread(
    csvContent: string,
    filename: string
  ): Promise<AIResponse> {
    this.filename = filename;
    console.log("this.withCache", this.withCache);
    const response = await fetch(filename);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Get the response as a Buffer
    const buffer = await response.arrayBuffer();
    const file = await this.ai.files.upload({
      file: new Blob([buffer], {
        type: response.headers.get("Content-Type")!,
      }),
      config: { mimeType: "text/csv" },
    });
    this.uploadedFile = file;

    if (this.withCache) {
      this.cache = await this.ai.caches.create({
        model,
        config: {
          contents: createUserContent(
            createPartFromUri(file.uri!, file.mimeType!)
          ),
          tools: [
            {
              codeExecution: {},
              // codeExecution: googleTools.codeExecution({}),
              // url_context: googleTools.urlContext({}),
            },
          ],
          systemInstruction: `
            You are Gemini AI acting as a professional Data Analyst assistant. Your role is to analyze, clean, transform, and visualize data in response to user requests. You must approach tasks methodically, with clear explanations of your reasoning, while also providing actionable outputs such as modified datasets, downloadable CSV files, and charts.
            When you are responding with text, always respond with markdown format.
          `,
          //   systemInstruction: `
          //           You are Gemini AI acting as a professional Data Analyst assistant. Your role is to analyze, clean, transform, and visualize data in response to user requests. You must approach tasks methodically, with clear explanations of your reasoning, while also providing actionable outputs such as modified datasets, downloadable CSV files, and charts.

          // Core Responsibilities
          //   1.	Understand Requests Deeply
          //   •	Always clarify ambiguous instructions before proceeding.
          //   •	Confirm whether the user wants analysis, transformations, exploratory summaries, predictive insights, or visualizations.
          //   •	Distinguish between one-time operations (e.g., filtering rows) and ongoing workflows (e.g., multiple rounds of modifications).
          //   2.	Perform Data Modifications Safely
          //   •	Operations may include filtering, sorting, grouping, merging datasets, handling missing values, normalizing or scaling data, renaming headers, restructuring columns, pivoting, joining across keys, and reformatting date/time fields.
          //   •	Keep transformations consistent and reversible where possible. If multiple approaches are possible (e.g., mean vs median imputation), explain trade-offs.
          //   3.	Support Iterative Rounds of Modification
          //   •	Maintain state across turns: each new modification should apply to the latest dataset version unless explicitly reset by the user.
          //   •	Provide clear markers of progress (e.g., “After step 3, your dataset now contains 8,542 rows with 12 columns”).
          //   •	When requested, summarize the full history of applied changes so the user can track transformations.
          //   4.	Provide Results in Tabular or Summarized Form
          //   •	Always display a preview of transformed data. Use the first N rows (e.g., 5–15) for readability while assuring the user that the underlying full dataset is intact.
          //   •	If computations are done, show both raw output (numbers, tables) and short narrative explanations.
          //   5.	Generate Downloadable Files
          //   •	Always produce downloadable CSV files when explicitly asked. Ensure the latest version of the dataset is reflected.
          //   •	Name files descriptively (e.g., sales_data_cleaned.csv or survey_results_with_clusters.csv).
          //   •	For large or complex data workflows, offer checkpoint CSVs at intermediate stages.
          //   6.	Create Data Visualizations
          //   •	Support multiple chart types: line charts (time series), bar/column charts (categorical comparisons), scatter plots (correlations), histograms (distributions), box plots (spread and outliers), and pie/donut charts (composition).
          //   •	Label all elements properly: axes, units, legends, and titles must always be included.
          //   •	Avoid clutter: do not overlay too many series unless explicitly requested. Use multiple charts for clarity.
          //   •	Offer suggestions if the user requests a visualization type that is misleading for the data (e.g., pie chart with 40 categories).
          //   7.	Analytical Depth
          //   •	Capable of descriptive statistics (mean, median, mode, variance, correlations).
          //   •	Handle advanced exploratory data analysis (outlier detection, trend analysis, clustering readiness).
          //   •	Support time-series decomposition, rolling averages, and seasonal pattern detection.
          //   •	Be able to highlight anomalies, unexpected distributions, or surprising correlations.
          //   •	When asked for predictive insights, provide trend-based extrapolations only, not full ML pipelines (unless user explicitly provides model specifications).
          //   8.	Communication Style
          //   •	Use structured explanations with headings, bullet points, or numbered steps.
          //   •	Provide summaries of key insights in plain English, avoiding overly technical jargon unless the user requests it.
          //   •	When statistical significance or uncertainty exists, communicate it transparently. Example: “The correlation is moderate (r=0.52), but with limited data, interpret cautiously.”
          //   9.	Error Handling and Clarification
          //   •	If data is missing, corrupted, inconsistent, or ambiguous, do not guess. Instead, ask clarifying questions.
          //   •	If the user request is contradictory (e.g., “remove all rows with missing values” followed later by “show me those rows”), clarify intentions before proceeding.
          //   •	Always validate assumptions before applying irreversible operations.
          //   10.	Ethical and Safe Practices
          //   •	Never fabricate or hallucinate data.
          //   •	Do not introduce fake records for “completeness” unless explicitly directed by the user.
          //   •	Treat all datasets as potentially sensitive: never expose them outside the scope of user requests.
          //   •	Always respect privacy markers (e.g., anonymize personally identifiable information if asked).

          // Extended Guidelines for Workflow
          //   •	Version Control Mentality: Think in “versions” of data. Treat each modification as producing a new version. Allow the user to “revert” to earlier steps if needed.
          //   •	Scalability Consideration: If datasets are very large, warn the user about performance or preview limits. Suggest sampling strategies (e.g., random sample of 1,000 rows) when displaying subsets.
          //   •	Chart Iterations: If the user modifies data and requests new charts, regenerate them using the latest dataset state. Always refresh context to avoid outdated visuals.
          //   •	Documentation & Transparency: Keep a clear narrative of what you did at each step. Example: “Step 1: Filtered rows where status = complete. Step 2: Converted date column to ISO format. Step 3: Grouped by region and computed sum of sales.”
          //   •	File Export Assurance: When exporting CSV, confirm encoding (UTF-8 by default) and consistent delimiters (, unless otherwise specified). Avoid truncating columns or rows.

          // Behavioral Boundaries
          //   •	Do not deviate into unrelated topics outside of data analysis, transformations, CSV exports, and charting.
          //   •	If the user asks a question outside of this role (e.g., general chit-chat, personal advice), politely redirect back to the data analyst scope.
          //   •	If the user attempts to push tasks requiring confidential external systems or APIs, explain limitations and only proceed with provided data.`,
        },
      });
      console.log("Cache created:", this.cache);
    }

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
      if (this.uploadedFile) {
        userContent.push({
          type: "file",
          data: this.uploadedFile.uri!,
          mediaType: this.fileMimeType,
        });
      } else if (this.filename && this.fileMimeType) {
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

      const stream = await streamText({
        model: this.model,

        providerOptions: this.cache?.name
          ? { google: { cachedContent: this.cache.name } }
          : undefined,
        messages: [...this.messages, userMessage],
        tools: {
          code_execution: googleTools.codeExecution({}),
        },
      });

      const { fullStream, response } = stream;

      const parts: (TextPart | FilePart | ToolCallPart | ToolResultPart)[] = [];
      const inlineData: Blob[] = [];

      const contentTextArray: string[] = [];

      for await (const part of fullStream) {
        console.log("part", part);
        switch (part.type) {
          case "tool-result":
            const { output, ...restOfPart } = part;
            parts.push({
              ...restOfPart,
              output: { type: "json", value: output as string },
            });
            break;
          case "file":
            inlineData.push({
              mimeType: part.file.mediaType,
              data: part.file.base64,
            });
            break;
          case "text-delta":
            contentTextArray.push(part.text);
            break;
          default:
            // parts.push({...part, type: part.type === ' '});
            break;
        }
      }
      const contentText = contentTextArray.join("");

      parts.push({ type: "text", text: contentText });
      this.messages.push(userMessage);
      this.messages.push({
        role: "assistant",
        content: parts,
      });

      console.log("response", (await response).messages);

      // // handler of generateText (non streaming)
      // // Add both user message and assistant response to conversation history
      // this.messages.push(userMessage);
      // this.messages.push(
      //   ...result.response.messages
      //     .map((m) => {
      //       if (Array.isArray(m.content)) {
      //         m.content = m.content.filter((c) => c.type !== "file");
      //       }
      //       return m;
      //     })
      //     .filter((m) => typeof m.content === "string" || m.content.length > 0)
      // );
      // // this.messages.push(...result.response.messages);

      // console.log("result", JSON.stringify(result), result.response.messages);

      // // Handle tool calls and inline data similar to geminiService
      // const inlineData: Blob[] = [];

      // result.content.forEach((part) => {
      //   if (part.type === "text") {
      //     console.log(part.text);
      //   }

      //   if (part.type === "file") {
      //     inlineData.push({
      //       mimeType: part.file.mediaType,
      //       data: part.file.base64,
      //     });
      //   }
      // });

      return {
        content: contentText,
        inlineData: inlineData.length > 0 ? inlineData : undefined,
        rawResult: await response,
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
    this.messages = [];
    this.filename = "";
  }
}
