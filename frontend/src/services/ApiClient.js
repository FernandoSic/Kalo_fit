// ApiClient.js
import axios from "axios";

/** Si ya tienes estos tipos, elimina esto y usa tus importaciones */
// import { HttpMethod, ApiError } from '@/types';
export const HttpMethod = Object.freeze({
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
});

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status ?? null;
    this.data = data ?? null;
  }
}
/** fin de sustitutos */

/**
 * Headers: Record<string, string>
 * Params:  Record<string, string|number|boolean>
 * data:    Object|FormData|null
 */
export class ApiClient {
  #baseUrl = "";
  #defaultHeaders = {};
  #axios; // instancia de axios

  constructor(baseUrl = "", globalHeaders = {}) {
    this.setBaseUrl(baseUrl);
    this.#defaultHeaders = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...globalHeaders,
    };

    this.#axios = axios.create({
      baseURL: this.#baseUrl,
      // No seteamos headers aquí para poder fusionarlos en cada request
      validateStatus: () => true, // manejamos nosotros los errores como en fetch
    });
  }

  setBaseUrl(baseUrl) {
    if (typeof baseUrl !== "string") {
      throw new Error("baseUrl must be a string");
    }
    if (String(baseUrl).trim().length === 0) {
      throw new Error("baseUrl cannot be empty");
    }
    if (!String(baseUrl).endsWith("/")) {
      baseUrl += "/";
    }
    this.#baseUrl = baseUrl;

    // sincroniza con la instancia axios
    if (this.#axios) {
      this.#axios.defaults.baseURL = this.#baseUrl;
    }
  }

  setGlobalHeader(key, value) {
    this.#defaultHeaders[key] = value;
  }

  removeGlobalHeader(key) {
    delete this.#defaultHeaders[key];
  }

  async #request(
    method,
    path,
    data = null,
    params = {},
    headers = {},
    customOptions = {}
  ) {
    // normaliza path para replicar tu lógica de fetch
    if (String(path ?? "").startsWith("/")) {
      path = path.replace("/", "");
    }

    // merge de headers y limpieza de null/undefined
    const mergedHeaders = {
      ...this.#defaultHeaders,
      ...headers,
    };
    Object.keys(mergedHeaders).forEach((k) => {
      if (mergedHeaders[k] == null) delete mergedHeaders[k];
    });

    // Si data es FormData, dejamos que axios ponga el boundary y header
    const isFormData =
      typeof FormData !== "undefined" && data instanceof FormData;
    if (isFormData) {
      delete mergedHeaders["Content-Type"];
    } else if (data != null && mergedHeaders["Content-Type"] == null) {
      mergedHeaders["Content-Type"] = "application/json";
    }

    // Construimos config axios
    const config = {
      url: path,
      method,
      headers: mergedHeaders,
      params: params ?? {},
      // axios stringify automático para JSON, y maneja FormData nativamente
      data: data ?? undefined,
      ...customOptions, // permite overrides como timeout, responseType, etc.
    };

    const response = await this.#axios.request(config);

    // Intenta parsear como JSON si el servidor lo marca así (axios ya lo hace)
    const contentType = response.headers?.["content-type"] || "";
    let responseData = response.data;
    // (axios ya parsea JSON; si no viene JSON, deja text/arraybuffer según config)

    // Manejo de errores estilo fetch+ApiError
    if (response.status < 200 || response.status >= 300) {
      const statusText = response.statusText || "HTTP Error";
      throw new ApiError(
        `Error en la solicitud: ${statusText}`,
        response.status,
        responseData
      );
    }

    return responseData;
  }

  get(path, params = {}, headers = {}, options = {}) {
    return this.#request(HttpMethod.GET, path, null, params, headers, options);
  }

  post(path, data, params = {}, headers = {}, options = {}) {
    return this.#request(
      HttpMethod.POST,
      path,
      data,
      params,
      headers,
      options
    );
  }

  put(path, data, params = {}, headers = {}, options = {}) {
    return this.#request(HttpMethod.PUT, path, data, params, headers, options);
  }

  patch(path, data, params = {}, headers = {}, options = {}) {
    return this.#request(
      HttpMethod.PATCH,
      path,
      data,
      params,
      headers,
      options
    );
  }

  delete(path, params = {}, headers = {}, options = {}) {
    return this.#request(
      HttpMethod.DELETE,
      path,
      null,
      params,
      headers,
      options
    );
  }
}
