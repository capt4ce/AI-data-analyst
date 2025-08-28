import React from "react";
import { useAppContext } from "../../context/AppContext";
import DataVisualization from "../DataVisualization";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const MessageList: React.FC = () => {
  const { state } = useAppContext();

  const downloadCSV = (csvContent: string, fileName: string) => {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName || "data.csv"; // Default filename if not provided
    document.body.appendChild(link); // Append to body to make it clickable
    link.click(); // Programmatically click the link
    document.body.removeChild(link); // Clean up the element
    URL.revokeObjectURL(url); // Release the temporary URL
  };

  if (state.messages.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-gray-400 mb-4">
          <svg
            className="mx-auto h-12 w-12"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No messages yet
        </h3>
        <p className="text-gray-500">
          {state.csvData
            ? "Start asking questions about your data!"
            : "Load a CSV file to begin analyzing your data."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {state.messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${
            message.type === "user" ? "justify-end" : "justify-start"
          }`}
        >
          <div
            className={`max-w-3xl rounded-lg px-4 py-3 ${
              message.type === "user"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-900 shadow-md border"
            }`}
          >
            <div className="flex items-start space-x-3">
              {message.type === "assistant" && (
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                      />
                    </svg>
                  </div>
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="whitespace-pre-wrap break-words">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                </div>

                <div className="text-xs opacity-70 mt-2">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>

            {message.inlineData?.map((inlineData) => {
              switch (inlineData.mimeType) {
                case "image/png":
                  return (
                    <img src={`data:image/png;base64,${inlineData.data}`}></img>
                  );
                case "text/csv":
                  return (
                    <div>
                      CSV file{" "}
                      <button
                        onClick={() =>
                          downloadCSV(
                            atob(inlineData.data || ""),
                            "AI-report-result.csv"
                          )
                        }
                      >
                        Download
                      </button>
                    </div>
                  );
                case "image/svg+xml":
                  return (
                    <img
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(
                        atob(inlineData.data || "")
                      )}`}
                    />
                  );
                  break;
                default:
                  return `unhandled inlineData type: ${inlineData.mimeType}`;
              }
            })}

            {message.visualization && (
              <DataVisualization visualization={message.visualization} />
            )}
          </div>
        </div>
      ))}

      {state.isLoading && (
        <div className="flex justify-start">
          <div className="max-w-3xl rounded-lg px-4 py-3 bg-white text-gray-900 shadow-md border">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-white animate-spin"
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
                </div>
              </div>

              <div className="flex-1">
                <div className="text-gray-600">Analyzing your data...</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageList;
