/**
 * Defense-in-depth: a cheap regex pass that runs before the LLM call.
 * If high-risk keywords match, we set alertLevel to "high" regardless of LLM output.
 * The LLM is the primary signal; this is a safety net.
 */

const HIGH_RISK_PATTERNS: RegExp[] = [
  /\bkill\s+myself\b/i,
  /\bkilling\s+myself\b/i,
  /\bend\s+(my|it\s+all)\b/i,
  /\bsuicid(e|al)\b/i,
  /\bdon'?t\s+want\s+to\s+(live|be\s+here|exist)\b/i,
  /\bharm\s+myself\b/i,
  /\bhurt\s+myself\b/i,
  /\bcut(ting)?\s+myself\b/i,
  /\bno\s+reason\s+to\s+(live|go\s+on)\b/i,
  /\bwant\s+to\s+die\b/i,
  /\bworld\s+would\s+be\s+better\s+without\s+me\b/i,
];

export function detectCrisisSignal(text: string): boolean {
  if (!text) return false;
  return HIGH_RISK_PATTERNS.some((re) => re.test(text));
}

export const CRISIS_RESOURCES = [
  { region: "China", name: "Beijing Crisis Research and Intervention Center", contact: "010-82951332" },
  { region: "US", name: "988 Suicide & Crisis Lifeline", contact: "988" },
  { region: "International", name: "IASP Crisis Centres Directory", contact: "https://www.iasp.info/resources/Crisis_Centres/" },
];
