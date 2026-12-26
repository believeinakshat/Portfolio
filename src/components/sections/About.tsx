import photo from '../../assets/akshat-sharma.jpeg';

export default function About() {
  return (
    <section id="about" className="wrap about" aria-labelledby="about-title">
      <img src={photo} alt="Akshat Sharma" width={768} height={768} loading="lazy" />
      <div>
        <h2 id="about-title">How I got here</h2>
        <p>My background covers AI, data analysis and IT operations, including AI tool integration, workflow automation, access management and security. Earlier roles in IT recruitment and Dubai real estate strengthened my hiring and client communication skills.</p>
        <dl>
          <div><dt>Master of Computer Applications (MCA), Computer Science</dt><dd>Amity University, 2023 - 2025</dd></div>
          <div><dt>Bachelor of Science, Information Technology</dt><dd>Amity University, 2020 - 2023</dd></div>
        </dl>
      </div>
    </section>
  );
}
