export const matchesTextOrRegex = (value: string, query: string): boolean => {
  const trimmed = query.trim();
  if (trimmed === '') return true;
  const regexMatch = trimmed.match(/^\/(.*)\/(\w*)$/);
  if (regexMatch) {
    try {
      const [, body, flags] = regexMatch;
      const regex = new RegExp(body, flags);
      return regex.test(value);
    } catch {
      return false;
    }
  }
  return value.toLowerCase().includes(trimmed.toLowerCase());
};
