import { ApiClient } from "./ApiClient";

const baseUrlApi = import.meta.env.VITE_API_BASE_URL || '';

export const backendClient = new ApiClient(baseUrlApi);
