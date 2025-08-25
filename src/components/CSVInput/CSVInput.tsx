import React, { useState, useRef } from "react";
import { useAppContext } from "../../context/AppContext";
import { fetchAndParseCSV, getDataSummary } from "../../services/csvService";
import aiService from "../../services/aiService";
import { getAIApiKey, hasAIApiKey } from "../../utils/env";

const CSVInput: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [url, setUrl] = useState(state.csvUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      dispatch({ type: "SET_ERROR", payload: "Please enter a CSV URL" });
      return;
    }

    const apiKey = getAIApiKey();
    if (!hasAIApiKey()) {
      dispatch({
        type: "SET_ERROR",
        payload:
          "OpenAI API key is not configured. Please set VITE_AI_API_KEY in your environment variables.",
      });
      return;
    }

    dispatch({ type: "SET_PROCESSING_CSV", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });

    try {
      // const result = await fetchAndParseCSV(url.trim());
      // const { csvContent, filename, ...csvData } = result;

      // Clear any existing session before creating a new one
      aiService.clearSession();
      dispatch({ type: "CLEAR_MESSAGES" });

      // Initialize assistant and thread with the CSV file
      const result = await aiService.initializeAssistantAndThread("", url);
      console.log("result initializeAssistantAndThread", result);

      if (result) {
        dispatch({
          type: "ADD_MESSAGE",
          payload: {
            id: (Date.now() + 1).toString(),
            type: "assistant",
            content: result.content,
            timestamp: new Date(),
            visualization: result.visualization,
          },
        });
      }

      dispatch({
        type: "SET_CSV_DATA",
        payload: {
          csvData: {
            headers: [],
            rows: [[]],
            rawData: [],
          },
          csvContent: "",
          filename: "",
        },
      });
      dispatch({ type: "SET_CSV_URL", payload: url.trim() });

      // // Add initial message with data summary
      // const summary = getDataSummary(csvData);
      // dispatch({
      //   type: "ADD_MESSAGE",
      //   payload: {
      //     id: Date.now().toString(),
      //     type: "assistant",
      //     content: `CSV data loaded successfully!\n\n${summary}\n\nThe CSV file has been uploaded to OpenAI and an assistant thread has been created. You can now ask questions about your data or request visualizations.`,
      //     timestamp: new Date(),
      //   },
      // });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to load CSV data";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
    } finally {
      dispatch({ type: "SET_PROCESSING_CSV", payload: false });
    }
  };

  const handleClear = () => {
    setUrl("");
    dispatch({ type: "SET_CSV_URL", payload: "" });
    dispatch({ type: "SET_CSV_DATA", payload: null });
    dispatch({ type: "CLEAR_MESSAGES" });
    dispatch({ type: "SET_ERROR", payload: null });

    // Clear the OpenAI service session
    try {
      if (hasAIApiKey()) {
        aiService.clearSession();
      }
    } catch (error) {
      // Ignore errors when clearing session
      console.warn("Failed to clear OpenAI session:", error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Load CSV Data
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="csv-url"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            CSV URL (must be publicly accessible)
          </label>
          <input
            id="csv-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/data.csv"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={state.isProcessingCsv}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={state.isProcessingCsv}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {state.isProcessingCsv ? "Loading..." : "Load CSV"}
          </button>

          {state.csvData && (
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {state.error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{state.error}</p>
        </div>
      )}

      {state.csvData && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-600">
            ✓ CSV loaded: {state.csvData.rows.length} rows,{" "}
            {state.csvData.headers.length} columns
          </p>
        </div>
      )}
    </div>
  );
};

export default CSVInput;
