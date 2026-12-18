function assertSameOrigin(url: string): void {
  if (new URL(url, window.location.href).origin !== window.location.origin) {
    throw new Error(`Refusing cross-origin request to: ${url}`);
  }
}

// Prefers the JSON body's `error` field, which is what the MVC controller returns on 400.
async function readErrorMessage(res: Response): Promise<string> {
  const text = await res.text().catch(() => '');
  if (text) {
    try {
      const parsed = JSON.parse(text) as { error?: string };
      if (parsed && typeof parsed.error === 'string' && parsed.error.length > 0) {
        return parsed.error;
      }
    } catch {
      if (text.length <= 200) return text;
    }
  }
  return res.statusText || `HTTP ${res.status}`;
}

// MVC5's ValidateAntiForgeryToken only reads the token from form fields, so requests are
// sent as form bodies. Arrays are appended one value per item so MVC binds them to int[].
function toFormBody(data: object = {}): URLSearchParams {
  const params = new URLSearchParams();
  const token = document.querySelector<HTMLInputElement>('input[name="__RequestVerificationToken"]')?.value;
  if (token) params.set('__RequestVerificationToken', token);
  for (const [key, value] of Object.entries(data)) {
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, String(item));
    } else if (value != null) {
      params.set(key, String(value));
    }
  }
  return params;
}

// An expired session redirects to the login page, and a missing role answers with an HTML page, both with status 200.
async function readJson<T>(res: Response): Promise<T> {
  if (res.redirected || !res.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Your session may have expired, or you are not allowed to do this. Reload the page and try again.');
  }
  return res.json() as Promise<T>;
}

export async function fetchJson<T>(url: string): Promise<T> {
  assertSameOrigin(url);
  const res = await fetch(url, {
    mode: 'same-origin',
    credentials: 'same-origin',
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  return readJson<T>(res);
}

export async function postFormJson<T>(url: string, data: object = {}): Promise<T> {
  assertSameOrigin(url);
  const res = await fetch(url, {
    mode: 'same-origin',
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    body: toFormBody(data),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res));
  }
  return readJson<T>(res);
}
