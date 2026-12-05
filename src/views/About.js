import React from "react";
import aboutImg from "../assets/images/about.jpg";
import { SectionHeading } from "../components/BlueprintArrow";

const About = () => {
  return (
    <section id="about" className="section about">
      <div className="about__wrap">
        <div className="about__text">
          <SectionHeading className="about__heading">About Me</SectionHeading>

          <p className="about__p">
            Originally from South Korea <span aria-hidden="true">🇰🇷</span> and
            now based in Calgary, Canada <span aria-hidden="true">🇨🇦</span>, I
            graduated with a B.Sc. in Mechanical Engineering (Aerospace Minor)
            from the University of Calgary and currently work as a Mechanical
            EIT in the buildings industry with Stantec.
          </p>

          <p className="about__p">
            I am endlessly curious about how great systems are designed across
            scales—from sustainable buildings <span aria-hidden="true">🏢</span>{" "}
            and aircraft <span aria-hidden="true">✈️</span> to everyday products{" "}
            <span aria-hidden="true">📱</span>. Two long-term personal goals
            keep me inspired: designing and building my own custom home, and
            creating my own aircraft.
          </p>

          <p className="about__p">
            At my core, I enjoy spotting what makes each person talented and
            connecting people, emerging digital tools, and practical engineering{" "}
            <span aria-hidden="true">💡</span> to build stronger collective
            outcomes. Explore the skills, projects, and experiences below to see
            how those pieces come together.
          </p>
        </div>
        <figure className="about__media">
          <img
            className="about__img about__img--sq"
            src={aboutImg}
            alt="Yigon Kim"
            loading="lazy"
            decoding="async"
          />
          <figcaption className="about__cap">
            British Columbia, Canada
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default About;
