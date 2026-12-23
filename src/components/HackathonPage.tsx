"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import "@/styles/hackathon.css";

interface HackathonItem {
  title: string;
  paragraphs: string[];
  image: string;
}

const HACKATHONS: HackathonItem[] = [
  {
    title: "HacktechFusion 2.0",
    paragraphs: [
      "At the HacktechFusion 2.0 hackathon in BIET College, Davanagere, our team developed a website aimed at bridging the gap for unemployed graduates and unskilled students, enabling them to acquire the necessary skills for their desired careers. During the HacktechFusion 2.0 hackathon held in Davanagere, our team embarked on a project to create a website designed to provide a platform for unemployed graduates and unskilled students. The goal was to bridge the gap between their current skill levels and the requirements of the job market. Through our platform, users can explore and acquire the skills necessary for a wide range of careers, ensuring they are prepared for job opportunities in their chosen fields. The platform offers personalized skill development paths, job insights, and resources to help them upskill, ultimately improving their employability in today’s competitive market.",
    ],
    image: "/images/hack1.jpg",
  },
  {
    title: "IBM EcoEquify",
    paragraphs: [
      "At the IBM EcoEquify hackathon in BNMIT College, Bengaluru, a two-day event, our team developed a web page for water potability analysis, allowing customers to test if their drinking water is safe. We also built a customized waterbot and utilized data analytics and NLP for analyzing datasets and input text. During the two-day IBM EcoEquify hackathon in Bengaluru, our team chose the topic of water potability analysis with the goal of providing an easy-to-use solution for customers to test the safety of their drinking water. We developed a fully functional web page where users can input relevant water quality data, and through data analytics, the system evaluates whether the water is safe to drink. To enhance user experience, we also built a customized waterbot capable of interacting with users, answering queries about water safety, and guiding them through the testing process. The waterbot leverages natural language processing (NLP) to analyze user inputs, making the system intuitive and user-friendly. Additionally, we used datasets related to water quality to run data analytics and produce accurate, real-time results for water safety checks. This project was an excellent opportunity to combine our skills in web development, data analytics, and NLP to address a pressing issue of water safety in a user-centric way.",
    ],
    image: "/images/hack2.jpg",
  },
  {
    title: "Foss United",
    paragraphs: [
      "Participated in a 36-hour hackathon organized by FOSS United, held at JNNCE College, Shimoga, and conducted online across India. Our team worked on an object detection system using YOLO-V8 and Gmail API, designed to detect mammals in restricted water bodies and send instant notifications. At the 36-hour hackathon organized by FOSS United at JNNCE College, Shimoga, and conducted online across India, our team developed an object detection system using YOLO-V8 and Gmail API. The system, designed for integration with CCTV cameras, monitors restricted water bodies and detects the presence of moving mammals. This solution is particularly useful in areas where entry is restricted due to safety, religious, or drinking water concerns. Upon detecting any movement, the system instantly sends email notifications through the Gmail API to notify authorities, ensuring quick action can be taken. The project provides an efficient way to monitor water bodies and prevent unauthorized access, leveraging advanced detection techniques and real-time alerts.",
    ],
    image: "/images/hack3.jpg",
  },
];

export default function HackathonPage() {
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    document.body.classList.add("hack-body");

    const lastIdx = Number(localStorage.getItem("lastHoveredCardIndex") || 0);
    const initialCard = cardRefs.current[lastIdx] || cardRefs.current[0];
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

    localStorage.setItem("lastHoveredCardIndex", String(index));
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
          <b>HACKATHONS</b>
        </u>
      </h1>
      <p className="exhibition-subtitle">
        Participated in Hacktechfusion 2.0, EcoEquify, FOSS Hack, TechXcelerate
        and SheSecure
      </p>
      <section>
        <div className="container max-w-5xl mx-auto px-8">
          <div className="card-wraper">
            <div className="background" id="background" ref={bgRef}></div>
            {HACKATHONS.map((hack, index) => {
              const isZoomed = zoomedIndex === index;
              const isHidden = zoomedIndex !== null && zoomedIndex !== index;

              return (
                <a
                  key={hack.title}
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
                        <h3>{hack.title}</h3>
                        <p>
                          {hack.paragraphs[0]}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={hack.image} alt="img" />
                        </p>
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
