import data from './projects.json';

type Pair = [string, string];

/** The story of one project. `folder` is where its repo sits beside this one, for `npm run made-docs`. */
export interface Made {
  id: string;
  name: string;
  full?: string;
  logo: string;
  folder: string | null;
  line: string;
  open: { label: string; href: string };
  code: string | null;
  facts: Pair[];
  idea: string[];
  steps: Pair[];
  dropped: Pair[];
  skills: string[];
  tools: [string, string[]][];
  /** Colour code, name and what it is for. */
  colours: [string, string, string][];
  font: string;
  look: string;
  limits: string[];
  credits: Pair[];
  note?: string;
}

/** Newest first, after the Portfolio itself. */
export const made = data as unknown as Made[];
