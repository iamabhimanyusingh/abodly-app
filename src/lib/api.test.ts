import {
  api,
  clearAuthStorage,
  setActiveOrgId,
  setTokens,
  setUnauthorizedHandler,
} from "@/lib/api";

function mockResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) =>
        name.toLowerCase() === "content-type" ? "application/json" : null,
    },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

describe("api client", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    clearAuthStorage();
    setUnauthorizedHandler(null);
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });

  it("attaches Authorization and X-Organization-ID headers", async () => {
    setTokens("access-123", "refresh-456");
    setActiveOrgId("org-uuid-1");

    fetchMock.mockResolvedValueOnce(mockResponse([{ id: "p-1" }]));

    const data = await api.get<{ id: string }[]>("/properties/");
    expect(data).toEqual([{ id: "p-1" }]);

    const [, init] = fetchMock.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer access-123");
    expect(headers.get("X-Organization-ID")).toBe("org-uuid-1");
  });

  it("refreshes token on 401 and retries once", async () => {
    setTokens("expired-token", "valid-refresh");
    setActiveOrgId("org-uuid-1");

    fetchMock
      .mockResolvedValueOnce(mockResponse({ detail: "Token expired" }, 401))
      .mockResolvedValueOnce(
        mockResponse({ access: "fresh-token", refresh: "new-refresh" })
      )
      .mockResolvedValueOnce(mockResponse({ ok: true }));

    const result = await api.get<{ ok: boolean }>("/dashboard/summary/");
    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("calls unauthorizedHandler when refresh fails", async () => {
    setTokens("expired-token", "bad-refresh");
    const onUnauth = jest.fn();
    setUnauthorizedHandler(onUnauth);

    fetchMock
      .mockResolvedValueOnce(mockResponse({ detail: "Unauthorized" }, 401))
      .mockResolvedValueOnce(mockResponse({ detail: "Invalid refresh" }, 401));

    await expect(api.get("/properties/")).rejects.toThrow("Session expired");
    expect(onUnauth).toHaveBeenCalledTimes(1);
  });
});
