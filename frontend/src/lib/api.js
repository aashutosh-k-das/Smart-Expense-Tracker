const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("smart-expense-token");
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (!isFormData && options.body && !(options.body instanceof Blob) && typeof options.body !== "string") {
    options = {
      ...options,
      body: JSON.stringify(options.body),
    };
  }
  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return {};
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const message = detail
        .map((item) => item?.msg || item?.message || "Request failed")
        .join(", ");
      throw new Error(message);
    }
    throw new Error(detail || "Request failed");
  }
  return data;
}
