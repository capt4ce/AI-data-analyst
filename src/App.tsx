import React from "react";
import { AppProvider } from "./context/AppContext";
import CSVInput from "./components/CSVInput";
import MessageList from "./components/MessageList";
import ChatInterface from "./components/ChatInterface";

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50">
        <div className="container">
          {/* Header */}
          <header className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              AI Data Analyzer
            </h1>
            <p className="text-lg text-gray-600">
              Upload your CSV data and chat with AI to get insights and
              visualizations
            </p>
          </header>

          {/* Main Content */}
          <div className="space-y-6">
            {/* CSV Input Section */}
            <CSVInput />

            {/* Chat Messages */}
            <MessageList />

            {/* Chat Input */}
            <ChatInterface />
          </div>

          {/* Footer */}
          <footer className="mt-12 text-center text-sm text-gray-500">
            <p>Powered by OpenAI GPT-4 • Built with React & TypeScript</p>
            <p className="mt-1">
              Your API key is stored locally and never sent to our servers
            </p>
          </footer>
        </div>
      </div>
    </AppProvider>
  );
}

export default App;
