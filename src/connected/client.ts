// Without VITE_ENERGIA_API_BASE this app is the original one: nothing is saved and no request is made.
import type { Call } from './draft.ts';

const BASE = import.meta.env.VITE_ENERGIA_API_BASE || '';
export const connectedEnabled = BASE !== '';
export const dashboardUrl = (buildingId: string) => `${import.meta.env.VITE_ENERGIA_DASHBOARD_URL || ''}/building/${buildingId}`;

export const call: Call = async (method, path, body, headers = {}) => {
  try {
    const response = await fetch(BASE + path, {
      method, credentials: 'same-origin', cache: 'no-store',
      headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    // A static host answers every path with index.html, so only JSON counts as an answer from the API.
    if (!(response.headers.get('Content-Type') || '').startsWith('application/json')) return { status: 0, body: {} };
    return { status: response.status, body: await response.json() };
  } catch {
    return { status: 0, body: {} };
  }
};
