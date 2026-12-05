export const SKILL_PILLARS = [
  {
    id: "buildings",
    title: "Buildings",
    emoji: "🏢",
    summary:
      "Designing energy-efficient mechanical building systems and bridging engineering models with practical on-site execution.",
    skills: [
      "Mechanical Building Systems (HVAC / Hydronics / Plumbing)",
      "Energy Modelling (IES VE)",
      "Building Codes (NECB / ASHRAE)",
      "Revit & AutoCAD",
      "On-Site Construction",
    ],
  },
  {
    id: "planes",
    title: "Planes",
    emoji: "✈️",
    summary:
      "Combining aerodynamic simulation, lightweight composite fabrication, and mechanical design from sub-250 g RC craft to hypersonic inlets.",
    skills: [
      "Hypersonic & Aerodynamic CFD (OpenFOAM)",
      "Fixed-Wing UAV Design",
      "Composite Layup & Vacuum Bagging (Carbon Fiber)",
      "Aerospace Mechanisms",
    ],
  },
  {
    id: "product",
    title: "Product Design",
    emoji: "📱",
    summary:
      "Turning first-principles analysis into physical prototypes—balancing geometry, thermal/structural performance, and manufacturability.",
    skills: [
      "3D CAD (SolidWorks, Onshape)",
      "FEA & Numerical Modelling (MATLAB, CAE)",
      "Prototyping & DFM/DFA (3D Printing)",
      "Sensor & DAQ Systems (LabVIEW, Arduino, DoE)",
    ],
  },
  {
    id: "entrepreneurship",
    title: "Entrepreneurship",
    emoji: "💡",
    summary:
      "Translating technical strengths into structured services, repeatable workflows, and collaborative teams that deliver real-world value.",
    skills: [
      "Program & Offer Design",
      "Technical Workflow Standardization",
      "AI-Assisted Development & Automation",
      "Team Leadership & Client Consulting",
    ],
  },
];

export const PILLAR_FILTERS = [
  { id: "all", label: "All" },
  ...SKILL_PILLARS.map(({ id, title }) => ({ id, label: title })),
];
