import { useState } from 'react';
import { experiences, places, skills } from '../../data';

const groups = Array.from(new Set(skills.map((skill) => skill.group)));

export default function Skills({ onShow }: { onShow: (id: string) => void }) {
  const [name, setName] = useState('Software Architecture');
  const active = skills.find((skill) => skill.name === name)!;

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
                  <button key={skill.name} aria-pressed={skill.name === name} onClick={() => setName(skill.name)}>{skill.name}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="card evidence" aria-live="polite">
          <h3>{active.name}</h3>
          <ul>
            {active.where.map((id) => {
              const job = experiences.find((item) => item.id === id);
              const place = places[id];
              return (
                <li key={id}>
                  <strong>{job ? job.short : place.name}</strong>
                  <span className="muted">{job ? job.position : place.note}</span>
                  {job
                    ? <button className="link" onClick={() => onShow(id)}>Open the {job.short} ticket</button>
                    : <a href={place.href}>{place.action}</a>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
