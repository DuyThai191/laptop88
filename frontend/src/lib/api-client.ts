/**
 * API Client helper sử dụng Fetch API chuẩn của trình duyệt.
 * Tự động gắn Authorization Bearer token từ localStorage nếu có.
 */

const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
};

const buildUrl = (path: string): string => {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (cleanPath.startsWith("/api/")) {
    return cleanPath;
  }
  return `/api${cleanPath}`;
};

export const apiClient = {
  async get<T = any>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getAuthToken();
    const headers = new Headers(options.headers || {});
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(buildUrl(path), {
      credentials: "include",
      ...options,
      method: "GET",
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      const message = errorData?.message || errorData?.error?.message || `HTTP error ${res.status}`;
      const err = new Error(message);
      (err as any).response = { status: res.status, data: errorData };
      throw err;
    }

    return res.json();
  },

  async post<T = any>(path: string, body?: any, options: RequestInit = {}): Promise<T> {
    const token = getAuthToken();
    const headers = new Headers(options.headers || {});
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(buildUrl(path), {
      credentials: "include",
      ...options,
      method: "POST",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      const message = errorData?.message || errorData?.error?.message || `HTTP error ${res.status}`;
      const err = new Error(message);
      (err as any).response = { status: res.status, data: errorData };
      throw err;
    }

    return res.json();
  },

  async put<T = any>(path: string, body?: any, options: RequestInit = {}): Promise<T> {
    const token = getAuthToken();
    const headers = new Headers(options.headers || {});
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(buildUrl(path), {
      ...options,
      method: "PUT",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      const message = errorData?.message || errorData?.error?.message || `HTTP error ${res.status}`;
      const err = new Error(message);
      (err as any).response = { status: res.status, data: errorData };
      throw err;
    }

    return res.json();
  },

  async delete<T = any>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getAuthToken();
    const headers = new Headers(options.headers || {});
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(buildUrl(path), {
      ...options,
      method: "DELETE",
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      const message = errorData?.message || errorData?.error?.message || `HTTP error ${res.status}`;
      const err = new Error(message);
      (err as any).response = { status: res.status, data: errorData };
      throw err;
    }

    return res.json();
  },
};

export default apiClient;
