import { authClient } from "./auth-client";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const apiUrl = API_URL;

/** Public (unauthenticated) API fetch for listings/categories/etc. */
export async function publicFetch(path) {
  let response;
  try {
    response = await fetch(`${apiUrl}${path}`);
  } catch {
    throw new Error("Could not reach the API server. Is server/ running?");
  }

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(json.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return json;
}

/**
 * Call the Express API with a Better Auth JWT (JWT plugin).
 * Gets a fresh token from the session cookie, then sends it as
 * Authorization: Bearer <token>. Throws an Error with .status set
 * (and the server's message) on non-2xx responses.
 */
export async function apiFetch(path, { method = "GET", body } = {}) {
  const { data: tokenData, error: tokenError } = await authClient.token();
  if (tokenError || !tokenData?.token) {
    throw new Error("Could not get an access token. Please log in again.");
  }

  let response;
  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Could not reach the API server. Is server/ running?");
  }

  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(json.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return json;
}
