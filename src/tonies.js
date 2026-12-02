// -----------------------------------------------------------------------------
// Tonies cloud client (the only transport of this integration).
//
// Authentication: the Tonies account (e-mail + password) is exchanged for an
// OpenID Connect access token (password grant on the Tonies Keycloak realm),
// then sent as a Bearer token to the REST API (v2) that the official apps and
// the community clients use.
//
// The client never logs credentials or tokens. `fetchImpl` is injectable so the
// tests never touch the network.
// -----------------------------------------------------------------------------

export const LOGIN_URL =
  'https://login.tonies.com/auth/realms/tonies/protocol/openid-connect/token';
export const API_URL = 'https://api.tonie.cloud/v2';
const CLIENT_ID = 'meta-quickstart';
const REQUEST_TIMEOUT_MS = 20_000;
// An access token is renewed a bit before its announced expiry.
const TOKEN_MARGIN_MS = 60_000;

export class ToniesError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'ToniesError';
    // 'auth' (refused credentials) | 'network' | 'api' (unexpected answer)
    this.code = code;
  }
}

const asNumber = (value) => {
  const number = Number(value);
  return value === null || value === undefined || !Number.isFinite(number) ? null : number;
};

/** Reduce a raw Toniebox of the API to what the integration uses. */
export function normalizeToniebox(raw, householdId) {
  const battery = asNumber(raw.batteryLevel ?? raw.battery?.level ?? raw.battery);
  return {
    id: String(raw.id),
    householdId,
    name: raw.name || `Toniebox ${raw.id}`,
    battery: battery === null ? null : Math.min(100, Math.max(0, Math.round(battery))),
  };
}

/** Reduce a raw Creative-Tonie of the API to what the integration uses. */
export function normalizeCreativeTonie(raw, householdId) {
  const chapters = Array.isArray(raw.chapters) ? raw.chapters.length : null;
  return {
    id: String(raw.id),
    householdId,
    name: raw.name || `Creative-Tonie ${raw.id}`,
    chapters: asNumber(raw.chaptersPresent) ?? chapters ?? 0,
    secondsRemaining: asNumber(raw.secondsRemaining) ?? 0,
    secondsPresent: asNumber(raw.secondsPresent) ?? 0,
    transcoding: Boolean(raw.transcoding),
  };
}

export function createToniesClient({ fetchImpl = globalThis.fetch } = {}) {
  let token = null;
  let tokenExpiresAt = 0;
  let tokenOwner = '';

  async function send(url, init) {
    try {
      return await fetchImpl(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch {
      throw new ToniesError('network', 'The Tonies cloud cannot be reached.');
    }
  }

  async function login(username, password) {
    if (token && tokenOwner === username && Date.now() < tokenExpiresAt - TOKEN_MARGIN_MS) {
      return token;
    }
    const response = await send(LOGIN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'password',
        client_id: CLIENT_ID,
        scope: 'openid',
        username,
        password,
      }),
    });
    if (response.status === 400 || response.status === 401) {
      throw new ToniesError('auth', 'The Tonies account refused the credentials.');
    }
    if (!response.ok) {
      throw new ToniesError('api', `Tonies login failed (HTTP ${response.status}).`);
    }
    const body = await response.json();
    if (!body.access_token) {
      throw new ToniesError('api', 'Tonies login returned no access token.');
    }
    token = body.access_token;
    tokenOwner = username;
    tokenExpiresAt = Date.now() + (asNumber(body.expires_in) ?? 300) * 1000;
    return token;
  }

  async function get(path, { username, password }) {
    const response = await send(`${API_URL}${path}`, {
      headers: { authorization: `Bearer ${await login(username, password)}` },
    });
    if (response.status === 401) {
      // Expired or revoked token: forget it, the next call logs in again.
      token = null;
      throw new ToniesError('auth', 'The Tonies token was refused.');
    }
    if (!response.ok) {
      throw new ToniesError('api', `Tonies API error on ${path} (HTTP ${response.status}).`);
    }
    return response.json();
  }

  return {
    /** Check the credentials: resolves the number of households. */
    async testLogin(credentials) {
      token = null;
      return (await get('/households', credentials)).length;
    },

    /** Read every Toniebox and Creative-Tonie of the account. */
    async fetchSnapshot(credentials) {
      const households = await get('/households', credentials);
      const tonieboxes = [];
      const creativeTonies = [];
      for (const household of households) {
        const id = String(household.id);
        const [boxes, tonies] = await Promise.all([
          get(`/households/${id}/tonieboxes`, credentials),
          get(`/households/${id}/creativetonies`, credentials),
        ]);
        tonieboxes.push(...boxes.map((box) => normalizeToniebox(box, id)));
        creativeTonies.push(...tonies.map((tonie) => normalizeCreativeTonie(tonie, id)));
      }
      return { tonieboxes, creativeTonies, fetchedAt: Date.now() };
    },
  };
}
