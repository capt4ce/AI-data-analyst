import React, { useState, useRef } from "react";
import { useAppContext } from "../../context/AppContext";
import aiService from "../../services/aiService";
import { getAIApiKey, hasAIApiKey } from "../../utils/env";
import DataVisualization from "../DataVisualization";

const ChatInterface: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    const apiKey = getAIApiKey();
    if (!hasAIApiKey()) {
      dispatch({
        type: "SET_ERROR",
        payload:
          "OpenAI API key is not configured. Please set VITE_AI_API_KEY in your environment variables.",
      });
      return;
    }

    if (!state.csvData) {
      dispatch({
        type: "SET_ERROR",
        payload: "Please load a CSV file first",
      });
      return;
    }

    const userMessage = message.trim();
    setMessage("");

    // Add user message
    dispatch({
      type: "ADD_MESSAGE",
      payload: {
        id: Date.now().toString(),
        type: "user",
        content: userMessage,
        timestamp: new Date(),
      },
    });

    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });

    try {
      // Check if session is initialized
      if (!aiService.isSessionInitialized()) {
        dispatch({
          type: "SET_ERROR",
          payload:
            "Assistant session not initialized. Please reload the CSV file.",
        });
        return;
      }

      // Send message to the existing thread
      const response = await aiService.sendMessage(userMessage);

      // Add assistant message
      dispatch({
        type: "ADD_MESSAGE",
        payload: {
          id: (Date.now() + 1).toString(),
          type: "assistant",
          content: response.content,
          timestamp: new Date(),
          visualization: response.visualization,
        },
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to get AI response";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const isDisabled = state.isLoading || !state.csvData;
  const hasApiKey = hasAIApiKey();

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {!hasApiKey && (
        <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
          <h3 className="text-sm font-medium text-yellow-800 mb-2">
            OpenAI API Key Required
          </h3>
          <p className="text-sm text-yellow-700 mb-3">
            Please set your OpenAI API key in the environment variables to start
            analyzing your data.
          </p>
          <div className="bg-gray-100 p-3 rounded-md">
            <code className="text-xs text-gray-800">
              VITE_AI_API_KEY=your_actual_api_key_here
            </code>
          </div>
          <p className="text-xs text-yellow-600 mt-2">
            Add this to your .env file and restart the development server.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="flex-1">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              !state.csvData
                ? "Load a CSV file to start asking questions..."
                : !hasApiKey
                ? "Configure OpenAI API key to start chatting..."
                : "Ask a question about your data or request a visualization..."
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
            disabled={isDisabled || !hasApiKey}
          />
        </div>

        <button
          type="submit"
          disabled={isDisabled || !message.trim() || !hasApiKey}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          {state.isLoading ? (
            <>
              <svg
                className="animate-spin h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Analyzing...
            </>
          ) : (
            <>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
              Send
            </>
          )}
        </button>
      </form>

      {hasApiKey && (
        <div className="mt-3 text-center">
          <p className="text-xs text-green-600">✓ OpenAI API key configured</p>
        </div>
      )}
      {/* <DataVisualization
        visualization={JSON.parse(
          '{"type":"chart","chartType":"line","data":{"type":"line","data":[{"name":"105","Petal Length":6.6},{"name":"117","Petal Length":6.7},{"name":"118","Petal Length":6.9},{"name":"122","Petal Length":6.7},{"name":"131","Petal Length":6.4}],"xKey":"name","yKeys":["Petal Length"],"yLabels":["Petal Length"]},"config":{"title":"Data Visualization","description":"Generated from CSV data"}}'
        )}
      /> */}
    </div>
  );
};

export default ChatInterface;
