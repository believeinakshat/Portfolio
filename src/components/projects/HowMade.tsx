import { Lightbulb } from '@phosphor-icons/react';

/** Leads to a project's own part of the "How it was made" page. The bulb is the same one as in the header. */
export function HowMade({ id }: { id: string }) {
  return <a href={`/made/index.html#${id}`}><Lightbulb size={20} weight="duotone" aria-hidden="true" />How it was made</a>;
}
