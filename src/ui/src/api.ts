/**
 * Local API client for the speedrun companion.
 * The helpers keep the fetch and the display logic in one place.
 */

export const API_BASE = "http://127.0.0.1:8825";

export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}

/** Return the act label used in the tab controls. */
export function actLabel(act: number): string {
  return `Act ${act}`;
}

/** Turn an unknown error into a short line for the panel. */
export function errorText(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}
