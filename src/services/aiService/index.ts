// // use BE service
// import BackendApiService from "../backendApiService";
// export default new BackendApiService();

// use the service on the FE. The URLs to use in this method is limited by CORS
import { getAIApiKey } from "../../utils/env";
import { AIMultiModelService } from "../../../backend/src/services/AIMultiModelService";
export default new AIMultiModelService(getAIApiKey(), false);
