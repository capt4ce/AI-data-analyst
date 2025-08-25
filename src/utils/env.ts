/**
 * Get the OpenAI API key from environment variables
 * @returns The API key or null if not found
 */
export const getAIApiKey = (): string => {
  return import.meta.env.VITE_AI_API_KEY || "";
};

/**
 * Check if the OpenAI API key is configured
 * @returns True if API key is available
 */
export const hasAIApiKey = (): boolean => {
  const apiKey = getAIApiKey();
  return (
    apiKey !== null &&
    apiKey.trim() !== "" &&
    apiKey !== "your_openai_api_key_here"
  );
};
