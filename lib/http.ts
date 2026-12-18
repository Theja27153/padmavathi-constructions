/** Accept small JSON requests only; reject other content types and oversized input. */
export const readJson = async <T = unknown>(request: Request): Promise<T | null> => {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return null;
  if (Number(request.headers.get("content-length") ?? 0) > 16_384) return null;
  try {
    const text = await request.text();
    if (Buffer.byteLength(text) > 16_384) return null;
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};
