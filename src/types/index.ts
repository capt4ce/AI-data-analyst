import type { Blob } from "@google/genai";

export interface CSVData {
  headers: string[];
  rows: any[][];
  rawData: any[];
}

export interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  visualization?: VisualizationData;
  inlineData?: Blob[];
}

export interface VisualizationData {
  type: "chart" | "table";
  chartType?: "bar" | "line" | "pie" | "area";
  data:
    | any[]
    | {
        data: any[];
        type: string;
        xKey: string;
        yKeys: string[];
        yLabels: string[];
      };
  config?: {
    xKey?: string;
    yKey?: string;
    title?: string;
    description?: string;
  };
}

export interface AppState {
  csvData: CSVData | null;
  csvUrl: string;
  csvContent: string | null;
  csvFilename: string | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  isProcessingCsv: boolean;
}

export type AppAction =
  | {
      type: "SET_CSV_DATA";
      payload: {
        csvData: CSVData;
        csvContent: string;
        filename: string;
      } | null;
    }
  | { type: "SET_CSV_URL"; payload: string }
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_PROCESSING_CSV"; payload: boolean }
  | { type: "CLEAR_MESSAGES" };

export interface AIResponse {
  content: string;
  sendMessage?: any[];
  visualization?: VisualizationData;
  inlineData: Blob[];
}
