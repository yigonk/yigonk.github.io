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
            graduated from the University of Calgary with a Bachelor’s degree in
            Mechanical Engineering and an Aerospace Minor. Currently, I work at
            Stantec designing mechanical systems for buildings.
          </p>

          <p className="about__p">
            My engineering motivation is centered on buildings, aircraft, and
            everyday products, because those are the things I eventually want to
            design and build myself. I’m good at bridging people’s strengths to
            form a stronger team, and I like to build practical systems using
            innovative technology.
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
