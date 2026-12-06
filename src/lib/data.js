export const unwrap = (result) => (Array.isArray(result) ? result : result?.items || []);

export const byName = (a, b) => String(a?.name || '').localeCompare(String(b?.name || ''));