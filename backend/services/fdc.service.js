const FDC_BASE = process.env.FDC_BASE_URL || "https://api.nal.usda.gov/fdc/v1";
const API_KEY  = process.env.FDC_API_KEY;

if (!API_KEY) console.warn("[fdc] FDC_API_KEY no definido. Configura backend/.env");

async function fdcGet(path, params = {}) {
  const url = new URL(`${FDC_BASE}${path}`);
  url.searchParams.set("api_key", API_KEY);

  for (const [key,value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`FDC ${path} ${response.status} ${response.statusText}`);
    throw new Error(`FDC ${path} ${response.status} ${response.statusText}`, { cause: response });
  }
  return response.json();
}

exports.searchFoods = (query, pageNumber = 1, pageSize = 25) =>
  fdcGet("/foods/search", { query, pageNumber, pageSize });

exports.foodById = (fdcId) => fdcGet(`/food/${fdcId}`);

exports.listFoods = (pageNumber = 1, pageSize = 50) =>
  fdcGet("/foods/list", { pageNumber, pageSize });
