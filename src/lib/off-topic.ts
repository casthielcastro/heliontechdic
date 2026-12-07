/** Sentinel the model must return, alone, when the input is not about technology. */
export const OFF_TOPIC_SENTINEL = "FORA_DE_ESCOPO";

/** True when the model output is (only) the off-topic sentinel, allowing whitespace, punctuation and a JSON wrapper. */
export function isOffTopicResponse(text: string): boolean {
  const raw = text
    .replace(/```[\w-]*\n?/g, "")
    .replace(/[`"'*_~]/g, "")
    .replace(/^\s*(resposta|response|output|resultado)\s*[:\-–]\s*/i, "")
    .trim();
  if (!raw) return false;

  const collapsed = raw.replace(/\s+/g, " ").trim();
  if (/^FORA[_\s\-]?DE[_\s\-]?ESCOPO[.!?…]*$/i.test(collapsed)) return true;

  const compact = raw.replace(/\s+/g, "");
  return /^\{?"?fora[_-]?de[_-]?escopo"?\s*:\s*true\}?[.!]?$/i.test(compact);
}

export function googleSearchUrl(termo: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(termo.trim())}`;
}

export function offTopicCopy(termo: string): { text: string; href: string; linkLabel: string } {
  const t = termo.trim();
  if (t) {
    return {
      text: `O termo "${t}" não parece ser de tecnologia, então o HeliOn não vai explicá-lo. Nesse caso, talvez seja melhor pesquisar no Google:`,
      href: googleSearchUrl(t),
      linkLabel: `Pesquisar "${t}" no Google`,
    };
  }
  return {
    text: "Essa imagem não parece ser de tecnologia, então o HeliOn não vai explicá-la. Nesse caso, talvez seja melhor pesquisar no Google:",
    href: "https://www.google.com/",
    linkLabel: "Pesquisar no Google",
  };
}
