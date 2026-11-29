import { API_URL } from "./config";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(
    message: string,
    status: number,
    code?: string,
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (
    options.method ?? "GET"
  ).toUpperCase();

  const isMutation = ![
    "GET",
    "HEAD",
    "OPTIONS",
  ].includes(method);

  if (isMutation && !navigator.onLine) {
    throw new ApiError(
      "Sem conexão. Confira a internet e tente de novo.",
      0,
      "OFFLINE",
    );
  }

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new ApiError(
      error?.message ?? "Não deu pra concluir a operação.",
      response.status,
      error?.code,
    );
  }

  return response.json() as Promise<T>;
}