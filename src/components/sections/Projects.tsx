import { moreProjects } from '../../data';
import { Drawer } from '../projects/Drawer';

export default function Projects() {
  return (
    <section id="projects" className="wrap" aria-labelledby="projects-title">
      <h2 id="projects-title">Please do touch the projects</h2>
      <Drawer />

      <h3 id="more-projects" className="more-title">One more, same curiosity</h3>
      <ul className="card list">
        {moreProjects.map((project) => (
          <li key={project.name}>
            <strong>{project.name}</strong>
            <div><p>{project.text}</p><p className="muted">{project.tags}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
