const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const NETWORK_ERROR_MESSAGE = 'Cannot reach the server. Please check your connection and try again.';
const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';

// Single place that talks to fetch. Every API call goes through here so
// error handling and headers are the same everywhere.
export async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    // aborted requests (component unmounted) should stay as AbortError so callers can ignore them
    if (error.name === 'AbortError') throw error;
    throw new Error(NETWORK_ERROR_MESSAGE);
  }

  // body might not be JSON (proxy error page etc), so don't let that crash us
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error ?? GENERIC_ERROR_MESSAGE);
  }
  return payload;
}
