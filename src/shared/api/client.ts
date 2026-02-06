import axios, { AxiosRequestConfig } from 'axios';

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_RETRIES = 2;

export const API_BASE_URL = 'http://81.163.27.191:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
});

export const fetchJson = async <T>(
  path: string,
  options: AxiosRequestConfig = {},
  retries = DEFAULT_RETRIES,
): Promise<T> => {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await api.request<T>({
        url: path,
        method: options.method ?? 'GET',
        headers: options.headers,
        data: options.data,
        params: options.params,
        timeout: options.timeout ?? DEFAULT_TIMEOUT_MS,
      });
      return response.data;
    } catch (error) {
      lastError = error;
      if (attempt === retries) break;
      await new Promise(resolve => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }

  throw lastError;
};
