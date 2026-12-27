import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { usePhone } from '../../hooks/usePhone';
import { experiences, places, skills } from '../../data';

const groups = Array.from(new Set(skills.map((skill) => skill.group)));

export default function Skills({ onShow }: { onShow: (id: string) => void }) {
  const [name, setName] = useState('Software Architecture');
  const active = skills.find((skill) => skill.name === name)!;
  const phone = usePhone();
  const answer = useRef<HTMLDivElement>(null);
  const picked = useRef(false);

  // In a long group the answer can open below the screen, so bring it into view.
  useEffect(() => {
    if (picked.current && phone) answer.current?.scrollIntoView({ block: 'nearest' });
  }, [name, phone]);

  const evidence = (
    <div className="card evidence" ref={answer} aria-live="polite">
      <h3>{active.name}</h3>
      <ul>
        {active.where.map((id) => {
          const job = experiences.find((item) => item.id === id);
          const place = places[id];
          const label = job ? `Open the ${job.short} ticket` : place.action;
          const face = phone ? <ArrowRight size={20} weight="bold" aria-hidden="true" /> : label;
          const spoken = phone ? `${label}${job ? '' : `: ${place.name}`}` : undefined;
          return (
            <li key={id}>
              <strong>{job ? job.short : place.name}</strong>
              <span className="muted">{job ? job.position : place.note}</span>
              {job
                ? <button aria-label={spoken} onClick={() => onShow(id)}>{face}</button>
                : <a href={place.href} aria-label={spoken}>{face}</a>}
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <section id="skills" className="wrap" aria-labelledby="skills-title">
      <h2 id="skills-title">Skills, with receipts</h2>
      <p className="intro">Don't just believe in Akshat. Press a skill and check.</p>
      <div className="skills">
        <div>
          {groups.map((group) => (
            <div key={group} className="group">
              <h3>{group}</h3>
              <div className="row">
                {skills.filter((skill) => skill.group === group).map((skill) => (
                  <button key={skill.name} aria-pressed={skill.name === name} onClick={() => { picked.current = true; setName(skill.name); }}>{skill.name}</button>
                ))}
              </div>
              {/* On a phone the answer opens under the skill's own group, not at the end of the list. */}
              {phone && active.group === group && evidence}
            </div>
          ))}
        </div>
        {!phone && evidence}
      </div>
    </section>
  );
}
