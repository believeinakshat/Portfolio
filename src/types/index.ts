export interface Experience {
  id: string;
  /** Name shown on the journey. */
  short: string;
  /** Start year shown on the journey. */
  year: string;
  position: string;
  company: string;
  duration: string;
  description: string[];
  technologies: string[];
}

export interface Skill {
  name: string;
  group: string;
  /** Ids from experiences or places. */
  where: string[];
}
