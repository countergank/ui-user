import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

export interface ApiErrorEnvelope {
  statusCode?: number;
  code?: string;
  message?: string;
  traceId?: string;
}

export interface HttpRequestOptions extends Omit<RequestInit, "body" | "headers"> {
  body?: unknown;
  headers?: Record<string, string>;
}

export interface HttpClientDeps {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  getAccessToken?: () => string | null;
  getLocale?: () => string | null;
  onUnauthorized?: () => Promise<boolean>;
}

export interface HttpClient {
  request: <T>(path: string, options?: HttpRequestOptions) => Promise<T>;
  requestText: (path: string, options?: HttpRequestOptions) => Promise<string>;
  requestBlob: (path: string, options?: HttpRequestOptions) => Promise<Blob>;
}

const FALLBACK_CODE = "HTTP_ERROR";
const NETWORK_CODE = "NETWORK_ERROR";
const EXPIRED_TOKEN_CODE = "UA-SEC-001";

function toRequestBody(body: unknown): BodyInit | undefined {
  if (body === undefined) {
    return undefined;
  }

  return body instanceof FormData ? body : JSON.stringify(body);
}

function buildUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

async function toAppError(response: Response): Promise<AppError> {
  const raw = await response.text().catch(() => "");
  let envelope: ApiErrorEnvelope = {};

  if (raw !== "") {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null) {
        envelope = parsed;
      }
      // eslint-disable-next-line no-empty -- a non-JSON body still leaves the status to explain the failure.
    } catch {}
  }

  const code = typeof envelope.code === "string" ? envelope.code : FALLBACK_CODE;
  const message =
    typeof envelope.message === "string" && envelope.message !== ""
      ? envelope.message
      : `Request failed with status ${String(response.status)}`;

  return new AppError(message, {
    code,
    status: response.status,
    traceId:
      typeof envelope.traceId === "string" && envelope.traceId !== ""
        ? envelope.traceId
        : undefined,
  });
}

/**
 * @param deps - optional overrides: `baseUrl`, `fetchImpl`, `getAccessToken`, `getLocale`, and
 * `onUnauthorized`, which owns the single retry after a session renewal.
 * @returns A minimal JSON client that does not know about sessions.
 */
export function createHttpClient(deps: HttpClientDeps = {}): HttpClient {
  const baseUrl = deps.baseUrl ?? env.apiBaseUrl;
  const fetchImpl = deps.fetchImpl ?? fetch;

  const execute = async <T>(
    path: string,
    options: HttpRequestOptions,
    alreadyRetried: boolean,
    readSuccess: (response: Response) => Promise<T>,
  ): Promise<T> => {
    const headers = new Headers(options.headers);
    const body = toRequestBody(options.body);
    if (body !== undefined && !(body instanceof FormData)) {
      headers.set("content-type", "application/json");
    }

    const token = deps.getAccessToken?.() ?? null;
    if (token !== null && token !== "") {
      headers.set("authorization", `Bearer ${token}`);
    }

    const locale = deps.getLocale?.() ?? null;
    if (locale !== null && locale !== "") {
      headers.set("accept-language", locale);
    }

    let response: Response;
    try {
      response = await fetchImpl(buildUrl(baseUrl, path), {
        ...options,
        headers,
        body,
      });
    } catch {
      throw new AppError("Network request failed", { code: NETWORK_CODE });
    }

    if (response.ok) {
      return readSuccess(response);
    }

    const error = await toAppError(response);

    // Only a guard rejection (expired access token) means "renew and retry"; business 401s
    // such as an invalid two-factor code must reach the caller untouched.
    const expiredToken =
      response.status === 401 &&
      (error.code === FALLBACK_CODE || error.code === EXPIRED_TOKEN_CODE);

    if (expiredToken && !alreadyRetried && deps.onUnauthorized !== undefined) {
      const renewed = await deps.onUnauthorized().catch(() => false);
      if (renewed) {
        return execute<T>(path, options, true, readSuccess);
      }
    }

    throw error;
  };

  const readJson = async <T>(response: Response): Promise<T> => {
    if (response.status === 204) {
      return undefined as T;
    }

    const raw = await response.text();

    return raw === "" ? (undefined as T) : (JSON.parse(raw) as T);
  };

  return {
    request: <T>(path: string, options: HttpRequestOptions = {}) =>
      execute<T>(path, options, false, readJson<T>),
    requestText: (path: string, options: HttpRequestOptions = {}) =>
      execute<string>(path, options, false, (response) => response.text()),
    requestBlob: (path: string, options: HttpRequestOptions = {}) =>
      execute<Blob>(path, options, false, (response) => response.blob()),
  };
}
