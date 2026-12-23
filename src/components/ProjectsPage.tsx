"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import "@/styles/hackathon.css";

interface ProjectItem {
  title: string;
  tech: string;
  description: string;
}

const PROJECTS: ProjectItem[] = [
  {
    title: "Voice-Assisted Web Tool",
    tech: "Flask, Chrome Extension",
    description:
      "Developed an application enabling voice-controlled browsing and web interaction, integrating a Chrome Extension frontend with a Flask backend service to process voice commands seamlessly.",
  },
  {
    title: "Intelligent Predictive Maintenance Framework (Ongoing)",
    tech: "Python, Random Forest, Streamlit",
    description:
      "Developing sensor data analysis and forecasting using Random Forest models, complete with MAE/RMSE evaluation metrics and an interactive Streamlit dashboard for real-time monitoring.",
  },
  {
    title: "Intrusion Detection System",
    tech: "YOLOv8, GPS",
    description:
      "Developed a restricted-zone monitoring system using YOLOv8 object detection with automated alerts and GPS integration to identify unauthorized entry and notify authorities immediately.",
  },
  {
    title: "Water Purity Predictor",
    tech: "Machine Learning",
    description:
      "Developed a classification model to predict water usability from water quality parameters, enabling fast and reliable potability assessment.",
  },
];

export default function ProjectsPage() {
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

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

  const handleCardClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    index: number
  ) => {
    e.preventDefault();
    setZoomedIndex((prev) => (prev === index ? null : index));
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
          <b>TECHNICAL PROJECTS</b>
        </u>
      </h1>
      <p className="exhibition-subtitle">
        Click any project card to expand full details
      </p>
      <section>
        <div className="container max-w-5xl mx-auto px-8">
          <div className="card-wraper projects-grid">
            <div className="background" id="background" ref={bgRef}></div>
            {PROJECTS.map((project, index) => {
              const isZoomed = zoomedIndex === index;
              const isHidden = zoomedIndex !== null && zoomedIndex !== index;

              return (
                <a
                  key={project.title}
                  href="#"
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  onMouseEnter={() => handleMouseEnter(index)}
                  onMouseLeave={handleMouseLeave}
                  onClick={(e) => handleCardClick(e, index)}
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
                      <div>
                        <h3>{project.title}</h3>
                        <p className="project-tech">{project.tech}</p>
                        <p>{project.description}</p>
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
