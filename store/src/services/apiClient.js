// Small fetch wrapper used for every call to the backend:
// timeout, JSON in and out, and one error type the UI can show.

export class ApiError extends Error {
    constructor(message, { status = 0, code = 'network' } = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code; // network | timeout | http
    }
}

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function request(url, { method = 'GET', body, timeout = 12000, retries = 0, signal } = {}) {
    // only GET is retried, repeating a POST could charge twice
    const attempts = method === 'GET' ? retries + 1 : 1;
    let lastError;

    for (let attempt = 0; attempt < attempts; attempt++) {
        if (attempt > 0) await wait(300 * 2 ** (attempt - 1));

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);
        if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true });

        try {
            const res = await fetch(url, {
                method,
                headers: body ? { 'Content-Type': 'application/json' } : undefined,
                body: body ? JSON.stringify(body) : undefined,
                signal: controller.signal,
            });
            let data = null;
            try { data = await res.json(); } catch (e) { /* empty body */ }

            if (!res.ok) {
                const error = new ApiError((data && data.error) || `Request failed (${res.status})`, { status: res.status, code: 'http' });
                // 4xx means the request itself is wrong, no point trying again
                if (res.status < 500) throw error;
                lastError = error;
                continue;
            }
            return data;
        } catch (err) {
            if (err instanceof ApiError && err.status < 500 && err.status !== 0) throw err;
            lastError = err.name === 'AbortError'
                ? new ApiError('The server took too long to answer. Please try again.', { code: 'timeout' })
                : err instanceof ApiError ? err
                : new ApiError('Could not reach the server. Check your connection and try again.', { code: 'network' });
        } finally {
            clearTimeout(timer);
        }
    }
    throw lastError;
}
