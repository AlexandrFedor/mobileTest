type StringifyOptions = {
  maxDepth?: number;
  maxLength?: number;
};

export const safeStringify = (
  value: unknown,
  options: StringifyOptions = {},
): { text: string; truncated: boolean } => {
  const { maxDepth = 6, maxLength = 8000 } = options;
  const seen = new WeakSet<object>();

  const helper = (val: unknown, depth: number): unknown => {
    if (depth > maxDepth) return '[MaxDepth]';
    if (val && typeof val === 'object') {
      if (seen.has(val as object)) return '[Circular]';
      seen.add(val as object);
      if (Array.isArray(val)) return val.map(item => helper(item, depth + 1));
      const obj = val as Record<string, unknown>;
      const out: Record<string, unknown> = {};
      Object.keys(obj).forEach(key => {
        out[key] = helper(obj[key], depth + 1);
      });
      return out;
    }
    return val;
  };

  let text = '';
  let truncated = false;
  try {
    text = JSON.stringify(helper(value, 0), null, 2) ?? '';
  } catch {
    text = '[Unserializable]';
  }

  if (text.length > maxLength) {
    text = text.slice(0, maxLength) + '\n…[truncated]';
    truncated = true;
  }

  return { text, truncated };
};
