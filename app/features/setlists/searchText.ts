export const normalizeSearchText = (text: string): string => {
  return text.normalize("NFKC").toLocaleLowerCase("ja-JP").replace(/\s+/gu, " ").trim();
};

export const searchTokens = (q: string): string[] => {
  const normalized = normalizeSearchText(q);
  if (normalized == "") {
    return [];
  }

  return normalized.split(" ").filter((token) => token != "");
};

export const containsAllTokens = (text: string, tokens: string[]): boolean => {
  return tokens.every((token) => containsToken(text, token));
};

const containsToken = (text: string, token: string): boolean => {
  if (!/^[a-z0-9]+$/u.test(token)) {
    return text.includes(token);
  }

  const escaped = escapeRegExp(token);
  return new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "u").test(text);
};

const escapeRegExp = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
};
