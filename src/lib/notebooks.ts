export interface Notebook {
  id: string;
  marca: string;
  modelo: string;
}

export type NotebookInput = Omit<Notebook, "id">;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getCollectionUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_MOCKAPI_BASE_URL?.trim();
  if (!configuredUrl) {
    throw new ApiError(
      "Configure NEXT_PUBLIC_MOCKAPI_BASE_URL com a URL base do seu projeto MockAPI para conectar o inventário.",
    );
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(configuredUrl);
  } catch {
    throw new ApiError(
      "NEXT_PUBLIC_MOCKAPI_BASE_URL não é uma URL válida. Confira o arquivo .env.local.",
    );
  }

  if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") {
    throw new ApiError("A URL do MockAPI precisa usar HTTP ou HTTPS.");
  }

  return `${baseUrl.toString().replace(/\/+$/, "")}/notebooks`;
}

async function request(path = "", init?: RequestInit) {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");
  if (init?.body) headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${getCollectionUrl()}${path}`, {
      ...init,
      headers,
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ApiError("A API demorou para responder. Tente novamente.");
    }
    throw new ApiError(
      "Não foi possível conectar à API. Verifique a URL do MockAPI e tente novamente.",
    );
  }

  if (!response.ok) {
    const message = await readErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  return response;
}

async function readErrorMessage(response: Response) {
  const responseText = await response.text();
  if (responseText) {
    try {
      const body: unknown = JSON.parse(responseText);
      if (typeof body === "object" && body !== null && "message" in body) {
        const message = body.message;
        if (typeof message === "string" && message.trim()) return message;
      }
    } catch {
      return responseText;
    }
  }

  return `A API respondeu com erro (${response.status}). Tente novamente.`;
}

function parseNotebook(value: unknown): Notebook {
  if (
    typeof value !== "object" ||
    value === null ||
    !("id" in value) ||
    !("marca" in value) ||
    !("modelo" in value) ||
    (typeof value.id !== "string" && typeof value.id !== "number") ||
    typeof value.marca !== "string" ||
    typeof value.modelo !== "string"
  ) {
    throw new ApiError("A API retornou um notebook em formato inesperado.", 502);
  }

  return {
    id: String(value.id),
    marca: value.marca,
    modelo: value.modelo,
  };
}

export async function listNotebooks(): Promise<Notebook[]> {
  const response = await request();
  const body: unknown = await response.json();
  if (!Array.isArray(body)) {
    throw new ApiError("A API retornou uma lista de notebooks em formato inesperado.", 502);
  }
  return body.map(parseNotebook);
}

export async function createNotebook(values: NotebookInput): Promise<Notebook> {
  const response = await request("", {
    method: "POST",
    body: JSON.stringify(values),
  });
  return parseNotebook(await response.json());
}

export async function updateNotebook(
  id: string,
  values: NotebookInput,
): Promise<Notebook> {
  const response = await request(`/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(values),
  });
  return parseNotebook(await response.json());
}

export async function deleteNotebook(id: string): Promise<void> {
  await request(`/${encodeURIComponent(id)}`, { method: "DELETE" });
}
