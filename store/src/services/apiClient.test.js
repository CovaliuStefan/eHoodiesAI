import { request, ApiError } from './apiClient';

const jsonResponse = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

beforeEach(() => { global.fetch = jest.fn(); });
afterEach(() => { jest.useRealTimers(); delete global.fetch; });

test('returns the parsed JSON on success', async () => {
    fetch.mockResolvedValue(jsonResponse(200, { ok: true }));
    await expect(request('/x')).resolves.toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledTimes(1);
});

test('sends a JSON body with the right header on POST', async () => {
    fetch.mockResolvedValue(jsonResponse(200, {}));
    await request('/x', { method: 'POST', body: { a: 1 } });
    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(options.body).toBe('{"a":1}');
});

test('a 4xx error is not retried and keeps the server message', async () => {
    fetch.mockResolvedValue(jsonResponse(400, { error: 'Your cart is empty.' }));
    await expect(request('/x', { retries: 3 })).rejects.toMatchObject({ name: 'ApiError', status: 400, message: 'Your cart is empty.' });
    expect(fetch).toHaveBeenCalledTimes(1);
});

test('a 5xx on GET is retried and can recover', async () => {
    fetch.mockResolvedValueOnce(jsonResponse(500, { error: 'boom' })).mockResolvedValueOnce(jsonResponse(200, { paid: true }));
    await expect(request('/x', { retries: 2 })).resolves.toEqual({ paid: true });
    expect(fetch).toHaveBeenCalledTimes(2);
});

test('a GET that keeps failing gives up after the retries', async () => {
    fetch.mockResolvedValue(jsonResponse(503, { error: 'down' }));
    await expect(request('/x', { retries: 2 })).rejects.toMatchObject({ status: 503 });
    expect(fetch).toHaveBeenCalledTimes(3);
});

test('a POST is never retried, even on 5xx or network failure', async () => {
    fetch.mockResolvedValue(jsonResponse(500, { error: 'boom' }));
    await expect(request('/x', { method: 'POST', body: {}, retries: 5 })).rejects.toBeInstanceOf(ApiError);
    expect(fetch).toHaveBeenCalledTimes(1);

    fetch.mockReset();
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(request('/x', { method: 'POST', body: {}, retries: 5 })).rejects.toMatchObject({ code: 'network' });
    expect(fetch).toHaveBeenCalledTimes(1);
});

test('a request that takes too long fails with a timeout error', async () => {
    fetch.mockImplementation((url, { signal }) => new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
    }));
    await expect(request('/x', { timeout: 20 })).rejects.toMatchObject({ code: 'timeout' });
});
