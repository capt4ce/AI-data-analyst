import { createGoogleGenerativeAI } from "@ai-sdk/google";

// Vercel currently does not support context caching. Here's the workaround: https://github.com/vercel/ai/issues/3212#issuecomment-2812761306
const GoogleCustomVercelProvider = (apiKey: string) =>
  createGoogleGenerativeAI({
    apiKey: apiKey,
    fetch: async (input, init) => {
      const request = new Request(input, init);
      const headers = request.headers;
      const contentType = headers.get("content-type");

      // Check if it's a JSON request likely targeting the generateContent endpoint
      if (contentType?.includes("application/json")) {
        // Clone the request to read the body safely
        const clonedRequest = request.clone();
        try {
          const body = (await clonedRequest.json()) as Record<
            string,
            unknown | undefined
          >;

          // If cachedContent is present, remove fields disallowed by the API
          if (body?.cachedContent) {
            delete body.tools;
            delete body.toolConfig;
            delete body.systemInstruction;

            // Create a new init object with the modified body
            const newInit = {
              ...init,
              body: JSON.stringify(body), // Reserialize the modified body
            };
            // Fetch with the modified init object
            return fetch(input, newInit);
          }
        } catch {
          // console.error('Error processing request body:', error);
          // Proceed with the original request if JSON parsing fails or it's not the expected structure
        }
      }
      // Fallback to the original fetch call
      return fetch(input, init);
    },
  });

export default GoogleCustomVercelProvider;
