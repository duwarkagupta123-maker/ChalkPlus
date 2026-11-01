/**
 * ChalkPlus Centralized API Client
 * Automatically resolves relative URLs in local / full-stack mode,
 * and external API base URLs (VITE_API_URL) when deployed to static hosts like Vercel.
 */

export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function apiFetch(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  let res;
  try {
    res = await fetch(url, options);
  } catch (netErr) {
    throw new Error(`Failed to connect to backend: ${netErr.message}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text();
    if (text.includes('<!DOCTYPE') || res.status === 404) {
      throw new Error(
        'Backend server API not found. If running on Vercel, please deploy the backend server (e.g. on Render or Railway) and configure its URL as VITE_API_URL in your Vercel Project Settings.'
      );
    }
    throw new Error(`Unexpected non-JSON response from server (HTTP ${res.status}).`);
  }

  const data = await res.json();
  return { res, data };
}
