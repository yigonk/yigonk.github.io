import React from "react";
import aboutImg from "../assets/images/about.jpg";
import { SectionHeading, BlueprintTick } from "../components/BlueprintArrow";
import { TECHNICAL_TOOLKIT } from "../data/skills";

const About = () => {
  return (
    <section id="about" className="section about">
      <div className="about__wrap">
        <div className="about__text">
          <SectionHeading className="about__heading">About Me</SectionHeading>

          <p className="about__p">
            I’m a Korean-Canadian <span aria-hidden="true">🇰🇷🇨🇦</span>{" "}
            Mechanical Engineer-In-Training (EIT) based in Calgary, Alberta. I
            hold a Bachelor’s degree in Mechanical Engineering with an Aerospace
            Minor from the University of Calgary and currently design mechanical
            building systems at Stantec.
          </p>

          <p className="about__p">
            My motivation spans buildings, aircraft, and everyday hardware—driven
            by a long-term goal to build products and ventures that make a
            tangible difference in daily life. I work best at the intersection
            of analytical engineering, digital automation, and collaborative
            leadership, bringing people’s individual strengths together to turn
            complex technical ideas into practical systems.
          </p>

          <dl className="about__toolkit" aria-label="Technical toolkit">
            {TECHNICAL_TOOLKIT.map((group) => (
              <div key={group.domain} className="about__toolkitRow">
                <dt className="about__toolkitLabel">
                  <BlueprintTick className="about__toolkitTick" />
                  <span>{group.domain}</span>
                </dt>
                <dd className="about__toolkitItems">{group.items}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="about__media">
          <img
            className="about__img about__img--sq"
            src={aboutImg}
            alt="Yigon Kim"
            loading="lazy"
            decoding="async"
          />
          <figcaption className="about__cap">Kelowna, Canada</figcaption>
        </figure>
      </div>
    </section>
  );
};

export default About;
