
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://briefready-api-xufe.onrender.com"
).replace(/\/+$/, "");

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  created_at?: string;
};

type AuthResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

const TOKEN_KEY = "briefready_token";

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function logoutUser(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (authenticated) {
    const token = getToken();

    if (!token) {
      throw new Error("Please log in to continue.");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      "Unable to connect to BriefReady. Please check your internet connection."
    );
  }

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status}).`;

    try {
      const errorData = await response.json();

      if (typeof errorData.detail === "string") {
        errorMessage = errorData.detail;
      } else if (Array.isArray(errorData.detail)) {
        errorMessage = errorData.detail
          .map((item: { msg?: string }) => item.msg || "Invalid input")
          .join(", ");
      } else if (typeof errorData.message === "string") {
        errorMessage = errorData.message;
      }
    } catch {
      // Keep the default error message.
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function saveAuthSession(data: AuthResponse): AuthUser {
  if (!data.access_token) {
    throw new Error("The server did not return an access token.");
  }

  sessionStorage.setItem(TOKEN_KEY, data.access_token);

  return data.user;
}

export async function loginUser(data: {
  email: string;
  password: string;
}): Promise<AuthUser> {
  const response = await apiRequest<AuthResponse>(
    "/api/auth/login",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return saveAuthSession(response);
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const response = await apiRequest<AuthResponse>(
    "/api/auth/register",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return saveAuthSession(response);
}

export async function getCurrentUser(): Promise<AuthUser> {
  return apiRequest<AuthUser>(
    "/api/auth/me",
    {
      method: "GET",
    },
    true
  );
}

export async function analyzeDemoRequest(
  request: string
): Promise<unknown> {
  return apiRequest(
    "/api/briefs/analyze",
    {
      method: "POST",
      body: JSON.stringify({ request }),
    }
  );
}
