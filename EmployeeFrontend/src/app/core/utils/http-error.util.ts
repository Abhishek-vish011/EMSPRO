export function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') {
    return fallback;
  }

  const errObj = error as { error?: unknown; message?: string };
  const payload = errObj.error;

  if (typeof payload === 'string' && payload.trim()) {
    return payload.trim();
  }

  if (payload && typeof payload === 'object') {
    const body = payload as {
      message?: string;
      title?: string;
      errors?: Record<string, string[] | string>;
    };

    if (typeof body.message === 'string' && body.message.trim()) {
      return body.message.trim();
    }

    if (body.errors && typeof body.errors === 'object') {
      for (const value of Object.values(body.errors)) {
        if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'string') {
          return value[0];
        }
        if (typeof value === 'string' && value.trim()) {
          return value.trim();
        }
      }
    }

    if (typeof body.title === 'string' && body.title.trim()) {
      return body.title.trim();
    }
  }

  return fallback;
}
