export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 12000;

export async function apiRequest<T>(
  url: string,
  options: RequestOptions = {},
): Promise<T> {
  const {method = 'GET', body, headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS} =
    options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed: unknown = null;

    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const errorMessage =
        parsed &&
        typeof parsed === 'object' &&
        'message' in parsed &&
        typeof (parsed as {message: unknown}).message === 'string'
          ? (parsed as {message: string}).message
          : `Request failed with status ${response.status}`;

      throw new ApiError(errorMessage, response.status);
    }

    return parsed as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Request timed out. Please try again.', 408);
    }

    throw new ApiError(
      error instanceof Error
        ? error.message
        : 'Network error. Please check your connection.',
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
