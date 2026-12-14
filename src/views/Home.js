import React, { useState } from "react";
import Hero from "../components/Hero";
import About from "./About";
import Projects from "./Projects";
import Experience from "./Experience";
import Contact from "./Contact";

const Home = () => {
  const [selectedPillar, setSelectedPillar] = useState("all");

  return (
    <div className="page home">
      <Hero onSelectPillar={setSelectedPillar} />
      <About />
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
