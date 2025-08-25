import React, { createContext, useContext, useReducer } from "react";
import type { ReactNode } from "react";
import type { AppState, AppAction } from "../types";

const initialState: AppState = {
  csvData: null,
  csvUrl: "",
  csvContent: null,
  csvFilename: null,
  messages: [],
  isLoading: false,
  error: null,
  isProcessingCsv: false,
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case "SET_CSV_DATA":
      if (action.payload) {
        return {
          ...state,
          csvData: action.payload.csvData,
          csvContent: action.payload.csvContent,
          csvFilename: action.payload.filename,
          error: null,
        };
      } else {
        return {
          ...state,
          csvData: null,
          csvContent: null,
          csvFilename: null,
          error: null,
        };
      }
    case "SET_CSV_URL":
      return { ...state, csvUrl: action.payload };
    case "ADD_MESSAGE":
      return { ...state, messages: [...state.messages, action.payload] };
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_PROCESSING_CSV":
      return { ...state, isProcessingCsv: action.payload };
    case "CLEAR_MESSAGES":
      return { ...state, messages: [] };
    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
