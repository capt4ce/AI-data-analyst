import { getAIApiKey } from "../../utils/env";
import { AIMultiModelService } from "./AIMultiModelService";
import { GeminiService } from "./geminiService";

// const aiService = new AIMultiModelService(getAIApiKey());
export default new GeminiService(getAIApiKey());
