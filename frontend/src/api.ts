
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "https://briefready-api-xufe.onrender.com"
).replace(/\/+$/, "");

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  is_demo?: boolean;
  created_at?: string;
};

export type AnalysisResult = {
  project_overview: string;
  confirmed: { requirement: string; evidence: string }[];
  unclear: { requirement: string; evidence: string; why_unclear: string }[];
  missing: { item: string; why_needed: string }[];
  deliverables: string[];
  clarification_questions: { question: string; priority: string }[];
};

export type BackendProjectStatus =
  | "draft"
  | "in_progress"
  | "pending_client_review"
  | "changes_requested"
  | "completed";

export type ProjectRecord = {
  id: string;
  project_title: string;
  client_name: string;
  original_request: string;
  project_overview: string;
  confirmed: AnalysisResult["confirmed"];
  unclear: AnalysisResult["unclear"];
  missing: AnalysisResult["missing"];
  deliverables: string[];
  clarification_questions: AnalysisResult["clarification_questions"];
  status: BackendProjectStatus;
  created_at: string;
  updated_at: string;
};

export type ClientReviewRecord = {
  id: string;
  project_id: string;
  project_title: string;
  client_name: string;
  status: "pending" | "submitted" | "expired";
  answers: { question: string; answer: string }[];
  corrections: {
    requirement: string;
    corrected_requirement: string;
    reason: string;
  }[];
  comments: string;
  created_at: string;
  expires_at: string;
  submitted_at?: string | null;
};

export type PublicReviewRecord = {
  status: "pending" | "submitted";
  project_id?: string;
  project_title?: string;
  client_name?: string;
  project_overview?: string;
  confirmed?: AnalysisResult["confirmed"];
  unclear?: AnalysisResult["unclear"];
  missing?: AnalysisResult["missing"];
  deliverables?: string[];
  clarification_questions?: AnalysisResult["clarification_questions"];
  expires_at?: string;
  submitted_at?: string | null;
  message?: string;
};

export type ClientReviewSubmission = {
  client_name: string;
  answers: { question: string; answer: string }[];
  corrections: {
    requirement: string;
    corrected_requirement: string;
    reason: string;
  }[];
  comments: string;
};

export type ClientReviewLink = {
  message: string;
  review_id: string;
  review_url: string;
  status: "pending";
  expires_at: string;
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

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const token = getToken();
    if (!token) throw new Error("Please log in to continue.");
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
      // Preserve the fallback message.
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) return undefined as T;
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
  const response = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return saveAuthSession(response);
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const response = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return saveAuthSession(response);
}

export async function getCurrentUser(): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/me", { method: "GET" }, true);
}


// Best-effort API warm-up. This runs in the background while the visitor
// is viewing the login page so a sleeping host can start before sign-in.
export async function warmUpBackend(): Promise<void> {
  try {
    await apiRequest<{ status: string }>("/health", { method: "GET" });
  } catch {
    // Login itself will display a connection error if the API is unavailable.
  }
}

export async function getProjects(): Promise<ProjectRecord[]> {
  return apiRequest<ProjectRecord[]>("/api/projects", { method: "GET" }, true);
}

export async function getProjectById(id: string): Promise<ProjectRecord> {
  return apiRequest<ProjectRecord>(
    `/api/projects/${encodeURIComponent(id)}`,
    { method: "GET" },
    true
  );
}

export async function createProject(data: {
  project_title: string;
  client_name: string;
  original_request: string;
}): Promise<ProjectRecord> {
  return apiRequest<ProjectRecord>(
    "/api/projects/analyze",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    true
  );
}

export async function updateProjectStatus(
  id: string,
  status: BackendProjectStatus
): Promise<ProjectRecord> {
  return apiRequest<ProjectRecord>(
    `/api/projects/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    true
  );
}

export async function createClientReviewLink(
  projectId: string
): Promise<ClientReviewLink> {
  return apiRequest<ClientReviewLink>(
    `/api/projects/${encodeURIComponent(projectId)}/review-link`,
    { method: "POST" },
    true
  );
}

export async function getClientReviews(): Promise<ClientReviewRecord[]> {
  return apiRequest<ClientReviewRecord[]>(
    "/api/client-reviews",
    { method: "GET" },
    true
  );
}

export async function getPublicClientReview(
  token: string
): Promise<PublicReviewRecord> {
  return apiRequest<PublicReviewRecord>(
    `/api/public/reviews/${encodeURIComponent(token)}`,
    { method: "GET" }
  );
}

export async function submitPublicClientReview(
  token: string,
  data: ClientReviewSubmission
): Promise<{ message: string; status: "submitted"; submitted_at: string }> {
  return apiRequest(
    `/api/public/reviews/${encodeURIComponent(token)}/submit`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function analyzeDemoRequest(
  request: string
): Promise<AnalysisResult> {
  return apiRequest<AnalysisResult>(
    "/api/briefs/analyze",
    {
      method: "POST",
      body: JSON.stringify({ request }),
    }
  );
}
