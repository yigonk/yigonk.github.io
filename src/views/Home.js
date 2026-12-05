import React, { useState } from "react";
import Hero from "../components/Hero";
import About from "./About";
import Skills from "./Skills";
import Projects from "./Projects";
import Experience from "./Experience";
import Contact from "./Contact";

const Home = () => {
  const [selectedPillar, setSelectedPillar] = useState("all");

  return (
    <div className="page home">
      <Hero />
      <About />
      <Skills onSelectPillar={setSelectedPillar} />
      <Projects
        activePillar={selectedPillar}
        onChangePillar={setSelectedPillar}
      />
      <Experience />
      <Contact />
    </div>
  );
};

export default Home;
