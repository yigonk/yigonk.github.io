import React, { useMemo, useState } from "react";
import ProjectModal from "../components/ProjectModal";
import { SectionHeading } from "../components/BlueprintArrow";
import { PROJECTS } from "../data/projects";
import { PILLAR_FILTERS } from "../data/skills";

const Projects = ({ activePillar = "all", onChangePillar }) => {
  const [open, setOpen] = useState(null);

  const visibleProjects = useMemo(() => {
    if (activePillar === "all") {
      return PROJECTS;
    }
    return PROJECTS.filter((item) => item.pillars.includes(activePillar));
  }, [activePillar]);

  const counts = useMemo(() => {
    const map = { all: PROJECTS.length };
    PROJECTS.forEach((item) => {
      item.pillars.forEach((pillarId) => {
        map[pillarId] = (map[pillarId] || 0) + 1;
      });
    });
    return map;
  }, []);

  return (
    <section id="projects" className="section projects">
      <SectionHeading>Projects</SectionHeading>

      <div
        className="projects__filters"
        role="tablist"
        aria-label="Filter projects by domain"
      >
        {PILLAR_FILTERS.map((filter) => {
          const isActive = activePillar === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`filter-pill${isActive ? " is-active" : ""}`}
              onClick={() => onChangePillar && onChangePillar(filter.id)}
            >
              <span>{filter.label}</span>
              <span className="filter-pill__count">{counts[filter.id] || 0}</span>
            </button>
          );
        })}
      </div>

      <div className="projects__list">
        {visibleProjects.map((it) => (
          <button
            key={it.id}
            type="button"
            className="proj-card proj-card--wide"
            onClick={() => setOpen(it)}
            aria-label={`${it.title} details`}
          >
            <img
              className="proj-card__img"
              src={it.cover}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <div className="proj-card__label">
              <div className="proj-card__title">{it.title}</div>
            </div>
            <div className="proj-card__hover">
              <div className="proj-card__kw">{it.keywords.join(" • ")}</div>
            </div>
          </button>
        ))}
      </div>
      <ProjectModal item={open} onClose={() => setOpen(null)} />
    </section>
  );
};

export default Projects;
