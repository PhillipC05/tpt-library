import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiClient, ApiError } from '../index.js';

const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

function jsonResponse(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
  } as unknown as Response;
}

function errorResponse(status: number, body: { message: string } | null = null): Response {
  return {
    ok: false,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

beforeEach(() => {
  mockFetch.mockReset();
});

describe('ApiClient', () => {
  describe('request', () => {
    it('sets Authorization header when token is provided', async () => {
      mockFetch.mockResolvedValue(jsonResponse({ ok: true }));
      const client = new ApiClient({ baseUrl: 'http://localhost', token: 'my-token' });

      await client.request('/test');

      const [, init] = mockFetch.mock.calls[0];
      expect(init.headers).toMatchObject({ Authorization: 'Bearer my-token' });
    });

    it('does not set Authorization header when no token', async () => {
      mockFetch.mockResolvedValue(jsonResponse({ ok: true }));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await client.request('/test');

      const [, init] = mockFetch.mock.calls[0];
      expect(init.headers).not.toHaveProperty('Authorization');
    });

    it('throws ApiError on non-ok response', async () => {
      mockFetch.mockResolvedValue(errorResponse(404, { message: 'Not found' }));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await expect(client.request('/missing')).rejects.toThrow(ApiError);
      await expect(client.request('/missing')).rejects.toMatchObject({
        status: 404,
        message: 'Not found',
      });
    });

    it('throws ApiError with default message when body has no message', async () => {
      mockFetch.mockResolvedValue(errorResponse(500, null));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await expect(client.request('/error')).rejects.toThrow('Request failed with status 500');
    });

    it('returns parsed JSON on success', async () => {
      const data = { id: '1', name: 'Test' };
      mockFetch.mockResolvedValue(jsonResponse(data));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      const result = await client.request('/data');
      expect(result).toEqual(data);
    });

    it('returns undefined for 204 responses', async () => {
      mockFetch.mockResolvedValue(jsonResponse(undefined, 204));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      const result = await client.request('/no-content');
      expect(result).toBeUndefined();
    });
  });

  describe('HTTP methods via internal helpers', () => {
    it('catalog.get calls GET', async () => {
      mockFetch.mockResolvedValue(jsonResponse({ id: '1' }));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await client.catalog.get('1');

      const [url, init] = mockFetch.mock.calls[0];
      expect(url.toString()).toContain('/api/catalog/1');
      expect(init.method).toBe('GET');
    });

    it('catalog.create calls POST', async () => {
      mockFetch.mockResolvedValue(jsonResponse({ id: '1' }));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await client.catalog.create({ title: 'Book', author: 'Author', format: 'Book' });

      const [, init] = mockFetch.mock.calls[0];
      expect(init.method).toBe('POST');
      expect(JSON.parse(init.body)).toEqual({ title: 'Book', author: 'Author', format: 'Book' });
    });

    it('catalog.update calls PUT', async () => {
      mockFetch.mockResolvedValue(jsonResponse({ id: '1' }));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await client.catalog.update('1', { title: 'Updated' });

      const [, init] = mockFetch.mock.calls[0];
      expect(init.method).toBe('PUT');
    });

    it('catalog.delete calls DELETE', async () => {
      mockFetch.mockResolvedValue(jsonResponse(undefined, 204));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await client.catalog.delete('1');

      const [, init] = mockFetch.mock.calls[0];
      expect(init.method).toBe('DELETE');
    });

    it('circulation.checkout calls POST', async () => {
      mockFetch.mockResolvedValue(jsonResponse({ id: 'loan-1' }));
      const client = new ApiClient({ baseUrl: 'http://localhost' });

      await client.circulation.checkout({ patronId: 'p1', itemId: 'i1' });

      const [, init] = mockFetch.mock.calls[0];
      expect(init.method).toBe('POST');
    });
  });
});

describe('ApiError', () => {
  it('has correct name and properties', () => {
    const err = new ApiError(422, 'Validation failed');
    expect(err.name).toBe('ApiError');
    expect(err.status).toBe(422);
    expect(err.message).toBe('Validation failed');
    expect(err).toBeInstanceOf(Error);
  });
});
