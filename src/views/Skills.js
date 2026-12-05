import React from "react";
import { SectionHeading, BlueprintArrow } from "../components/BlueprintArrow";
import { SKILL_PILLARS } from "../data/skills";

const Skills = ({ onSelectPillar }) => {
  const handleExplore = (pillarId) => {
    if (onSelectPillar) {
      onSelectPillar(pillarId);
    }
    const target = document.getElementById("projects");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="skills" className="section skills">
      <SectionHeading>Skills &amp; Domains</SectionHeading>
      <p className="skills__lead">
        Four interconnected domains guiding how I engineer systems, build
        products, and turn ideas into practical impact.
      </p>

      <div className="skills__grid">
        {SKILL_PILLARS.map((pillar) => (
          <article key={pillar.id} className="skill-card">
            <header className="skill-card__head">
              <span className="skill-card__emoji" aria-hidden="true">
                {pillar.emoji}
              </span>
              <h3 className="skill-card__title">{pillar.title}</h3>
            </header>

            <p className="skill-card__summary">{pillar.summary}</p>

            <ul className="skill-card__tags" aria-label={`${pillar.title} skills`}>
              {pillar.skills.map((skill) => (
                <li key={skill} className="tag">
                  {skill}
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="bp-link skill-card__cta"
              onClick={() => handleExplore(pillar.id)}
            >
              <span>Explore {pillar.title} projects</span>
              <BlueprintArrow />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Skills;
