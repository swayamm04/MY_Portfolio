"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import "@/styles/hackathon.css";

interface ProjectItem {
  title: string;
  tech: string;
  description: string;
  category: "freelance" | "technical";
  favicon?: string;
  liveUrl?: string;
  repoUrl: string;
}

const PROJECTS: ProjectItem[] = [
  {
    title: "Vishwaas",
    tech: "Next.js, Node.js, Express, MongoDB",
    description:
      "Verified local services and business directory across Karnataka cities, enabling users to explore businesses by city and category and connect directly via phone or WhatsApp.",
    category: "freelance",
    favicon: "/images/vishwaas-favicon.png",
    liveUrl: "https://vishwaas.in/",
    repoUrl: "https://github.com/swayamm04/shimogga_serve",
  },
  {
    title: "Plot&Acre",
    tech: "Next.js, Node.js, Express, MongoDB",
    description:
      "Premium real estate platform showcasing architectural properties, luxury villas, plots, and estates with custom listing management and rich media workflows.",
    category: "freelance",
    favicon: "/images/plotandacre-favicon.jpeg",
    liveUrl: "https://plotandacre.com/",
    repoUrl: "https://github.com/swayamm04/isiriproperties",
  },
  {
    title: "Voice-Assisted Web Tool",
    tech: "Flask, Chrome Extension",
    description:
      "Developed an application enabling voice-controlled browsing and web interaction, integrating a Chrome Extension frontend with a Flask backend service to process voice commands seamlessly.",
    category: "technical",
    repoUrl: "https://github.com/swayamm04/Intellint",
  },
  {
    title: "Intelligent Predictive Maintenance Framework (Ongoing)",
    tech: "Python, Random Forest, Streamlit",
    description:
      "Developing sensor data analysis and forecasting using Random Forest models, complete with MAE/RMSE evaluation metrics and an interactive Streamlit dashboard for real-time monitoring.",
    category: "technical",
    repoUrl:
      "https://github.com/swayamm04/MIT-mini-project-Smart-Manufacturing-system",
  },
  {
    title: "Intrusion Detection System",
    tech: "YOLOv8, GPS",
    description:
      "Developed a restricted-zone monitoring system using YOLOv8 object detection with automated alerts and GPS integration to identify unauthorized entry and notify authorities immediately.",
    category: "technical",
    repoUrl: "https://github.com/swayamm04",
  },
  {
    title: "Water Purity Predictor",
    tech: "Machine Learning",
    description:
      "Developed a classification model to predict water usability from water quality parameters, enabling fast and reliable potability assessment.",
    category: "technical",
    repoUrl: "https://github.com/swayamm04",
  },
];

export default function ProjectsPage() {
  const searchParams = useSearchParams();
  const isFreelanceView = searchParams.get("filter") === "freelance";

  const visibleProjects = isFreelanceView
    ? PROJECTS.filter((p) => p.category === "freelance")
    : PROJECTS;

  const [zoomedState, setZoomedState] = useState<{
    index: number;
    freelance: boolean;
  } | null>(null);
  const zoomedIndex =
    zoomedState && zoomedState.freelance === isFreelanceView
      ? zoomedState.index
      : null;

  const bgRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    document.body.classList.add("hack-body");

    const initialCard = cardRefs.current[0];
    const background = bgRef.current;

    if (initialCard && background) {
      const cardRect = initialCard.getBoundingClientRect();
      const x = cardRect.left + window.scrollX + cardRect.width / 2;
      const y = cardRect.top + window.scrollY + cardRect.height / 2;

      background.style.width = `${cardRect.width}px`;
      background.style.height = `${cardRect.height}px`;
      background.style.transform = `translate(${x - cardRect.width / 2}px, ${
        y - cardRect.height / 2
      }px)`;
      background.style.opacity = "0";
    }

    return () => {
      document.body.classList.remove("hack-body", "overflow");
    };
  }, []);

  useEffect(() => {
    if (zoomedIndex !== null) {
      document.body.classList.add("overflow");
    } else {
      document.body.classList.remove("overflow");
    }
  }, [zoomedIndex]);

  const handleMouseEnter = (index: number) => {
    if (zoomedIndex === index) return;

    const card = cardRefs.current[index];
    const background = bgRef.current;
    if (!card || !background) return;

    const rect = card.getBoundingClientRect();
    const x = rect.left + window.scrollX + rect.width / 2;
    const y = rect.top + window.scrollY + rect.height / 2;

    background.style.width = `${rect.width}px`;
    background.style.height = `${rect.height}px`;
    background.style.transform = `translate(${x - rect.width / 2}px, ${
      y - rect.height / 2
    }px)`;
    background.style.opacity = "1";
    background.style.top = "0%";
    background.style.left = "0%";
    background.style.transformOrigin = "center";
  };

  const handleMouseLeave = () => {
    const background = bgRef.current;
    if (!background) return;

    background.style.opacity = "0";
    background.style.width = "0px";
    background.style.height = "0px";
  };

  const handleCardClick = (index: number) => {
    setZoomedState((prev) =>
      prev && prev.freelance === isFreelanceView && prev.index === index
        ? null
        : { index, freelance: isFreelanceView }
    );
  };

  return (
    <div className="hack-page">
      <header className="exhibition-nav">
        <Link href="/" className="exhibition-brand">
          Khushan
        </Link>
        <Link href="/" className="exhibition-back">
          ← Back to Portfolio
        </Link>
      </header>
      <h1>
        <u>
          <b>{isFreelanceView ? "FREELANCE PROJECTS" : "TECHNICAL PROJECTS"}</b>
        </u>
      </h1>
      <p className="exhibition-subtitle">
        {isFreelanceView
          ? "Client websites built as a freelance developer — open live sites, GitHub repos, or click a card for details"
          : "Click any project card to expand full details, or open GitHub / live site links"}
      </p>
      <div className="projects-filter-bar">
        <Link
          href="/projects"
          className={`projects-filter-pill${!isFreelanceView ? " active" : ""}`}
        >
          All Projects ({PROJECTS.length})
        </Link>
        <Link
          href="/projects?filter=freelance"
          className={`projects-filter-pill${isFreelanceView ? " active" : ""}`}
        >
          Freelance ({PROJECTS.filter((p) => p.category === "freelance").length})
        </Link>
      </div>
      <section>
        <div className="container max-w-5xl mx-auto px-8">
          <div className="card-wraper projects-grid">
            <div className="background" id="background" ref={bgRef}></div>
            {visibleProjects.map((project, index) => {
              const isZoomed = zoomedIndex === index;
              const isHidden = zoomedIndex !== null && zoomedIndex !== index;

              return (
                <div
                  key={project.title}
                  role="button"
                  tabIndex={0}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  onMouseEnter={() => handleMouseEnter(index)}
                  onMouseLeave={handleMouseLeave}
                  onClick={() => handleCardClick(index)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCardClick(index);
                    }
                  }}
                  className={`card relative group block p-2 h-full w-full${
                    isZoomed ? " zoomed" : ""
                  }${isHidden ? " opacity-0" : ""}`}
                  style={
                    isZoomed
                      ? {
                          position: "fixed",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          width: "90vw",
                          height: "90vh",
                          zIndex: 1000,
                        }
                      : {
                          transform: "none",
                          position: "relative",
                          width: "unset",
                          height: "unset",
                          top: "0",
                          left: "0",
                          zIndex: 0,
                        }
                  }
                >
                  <div className="card-main">
                    <div className="card-inner">
                      <div className="project-card-content">
                        <div className="project-card-top">
                          <div className="project-card-identity">
                            {project.favicon && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={project.favicon}
                                alt={`${project.title} favicon`}
                                className="project-favicon"
                              />
                            )}
                            <h3>{project.title}</h3>
                          </div>
                          <div className="project-card-actions">
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="project-action-icon"
                              title="GitHub Repository"
                              aria-label={`${project.title} GitHub repository`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <i className="fab fa-github"></i>
                            </a>
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="project-action-icon project-action-live"
                                title="Visit Live Site"
                                aria-label={`Visit ${project.title} live website`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <i className="fas fa-arrow-up-right-from-square"></i>
                              </a>
                            )}
                          </div>
                        </div>
                        <p className="project-tech">{project.tech}</p>
                        <p>{project.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
