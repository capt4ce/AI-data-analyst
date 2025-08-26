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

export interface AIResponse {
  content: string;
  inlineData?: Blob[];
  visualization?: VisualizationData;
  rawResult?: any;
}

export interface InitializeSessionRequest {
  csvContent: string;
  filename: string;
}

export interface SendMessageRequest {
  message: string;
  sessionId?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}
