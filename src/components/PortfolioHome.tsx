"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import "@/styles/home.css";

const FULL_TEXT_TWO = "I'm Khushan Gowda GH";
const FULL_TEXT_THREE = "M.E. Big Data Analytics";

export default function PortfolioHome() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [typedTwo, setTypedTwo] = useState("");
  const [typedThree, setTypedThree] = useState("");

  const rootRef = useRef<HTMLDivElement>(null);
  const navbarRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const menuBtnRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLElement>(null);
  const homeContentRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  const glideToRef = useRef<(targetY: number) => void>(() => {});

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    document.body.style.overflow = "";
  }, []);

  // Sync body class for home page
  useEffect(() => {
    document.body.classList.add("home-body");
    document.body.classList.remove("dark-mode");

    return () => {
      document.body.classList.remove("home-body", "dark-mode");
      document.body.style.overflow = "";
    };
  }, []);

  // Typing animation for Home section
  useEffect(() => {
    let cancelled = false;
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    let indexTwo = 0;
    function typeTextTwo() {
      if (cancelled) return;
      if (indexTwo < FULL_TEXT_TWO.length) {
        indexTwo += 1;
        setTypedTwo(FULL_TEXT_TWO.slice(0, indexTwo));
        timeouts.push(setTimeout(typeTextTwo, 100));
      } else {
        timeouts.push(
          setTimeout(() => {
            let indexThree = 0;
            function typeTextThree() {
              if (cancelled) return;
              if (indexThree < FULL_TEXT_THREE.length) {
                indexThree += 1;
                setTypedThree(FULL_TEXT_THREE.slice(0, indexThree));
                timeouts.push(setTimeout(typeTextThree, 80));
              }
            }
            typeTextThree();
          }, 500)
        );
      }
    }

    timeouts.push(setTimeout(typeTextTwo, 500));

    return () => {
      cancelled = true;
      timeouts.forEach(clearTimeout);
    };
  }, []);

  // Photography-gallery style exponential damped scrolling + ease.expo glides + parallax
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const easeExpo = (t: number) =>
      t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);

    const TAU_SCROLL = 0.24;
    const GLIDE_MS = reduce ? 0 : 950;

    const scrollSt: {
      current: number;
      target: number;
      wheeling: boolean;
      glide: { from: number; to: number; t0: number; dur: number } | null;
      parallax: number;
      portraitY: number;
    } = {
      current: window.scrollY,
      target: window.scrollY,
      wheeling: false,
      glide: null,
      parallax: 0,
      portraitY: 0,
    };

    const clampScroll = (y: number) => {
      const maxY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return Math.max(0, Math.min(maxY, y));
    };

    glideToRef.current = (targetY: number) => {
      const clamped = clampScroll(targetY);
      if (reduce) {
        window.scrollTo({ top: clamped, behavior: "auto" });
        scrollSt.current = scrollSt.target = clamped;
        return;
      }
      scrollSt.wheeling = false;
      scrollSt.target = clamped;
      scrollSt.glide = {
        from: window.scrollY,
        to: clamped,
        t0: performance.now(),
        dur: GLIDE_MS,
      };
    };

    const onWheel = (e: WheelEvent) => {
      if (reduce) return;
      if (document.body.style.overflow === "hidden") return;
      if (e.ctrlKey || e.metaKey) return;

      e.preventDefault();
      if (!scrollSt.wheeling && !scrollSt.glide) {
        scrollSt.current = scrollSt.target = window.scrollY;
      }
      scrollSt.glide = null;
      scrollSt.wheeling = true;

      const delta = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      scrollSt.target = clampScroll(scrollSt.target + delta);
    };

    const cancelAutoScroll = () => {
      scrollSt.wheeling = false;
      scrollSt.glide = null;
      scrollSt.current = scrollSt.target = window.scrollY;
    };

    let lastScroll = window.scrollY;
    let navTicking = false;

    const onNativeScroll = () => {
      const y = window.scrollY;
      if (!scrollSt.wheeling && !scrollSt.glide) {
        scrollSt.current = scrollSt.target = y;
      }
      setShowScrollTop(y > 300);

      if (!navTicking) {
        window.requestAnimationFrame(() => {
          setIsSticky(y > 50);
          if (y > lastScroll && y > 300) {
            setNavHidden(true);
          } else if (y < lastScroll || y < 100) {
            setNavHidden(false);
          }
          lastScroll = y;
          navTicking = false;
        });
        navTicking = true;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", cancelAutoScroll, { passive: true });
    window.addEventListener("mousedown", cancelAutoScroll, { passive: true });
    window.addEventListener("keydown", cancelAutoScroll, { passive: true });
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    onNativeScroll();

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (scrollSt.glide) {
        const g = scrollSt.glide;
        const t = g.dur ? Math.min(1, (now - g.t0) / g.dur) : 1;
        const nextY = g.from + (g.to - g.from) * easeExpo(t);
        scrollSt.current = nextY;
        window.scrollTo({ top: nextY, behavior: "auto" });
        if (t >= 1) {
          scrollSt.glide = null;
          scrollSt.current = scrollSt.target = g.to;
        }
      } else if (scrollSt.wheeling) {
        const k = 1 - Math.exp(-dt / TAU_SCROLL);
        scrollSt.current += (scrollSt.target - scrollSt.current) * k;
        window.scrollTo({ top: scrollSt.current, behavior: "auto" });
        if (Math.abs(scrollSt.target - scrollSt.current) < 0.4) {
          window.scrollTo({ top: scrollSt.target, behavior: "auto" });
          scrollSt.current = scrollSt.target;
          scrollSt.wheeling = false;
        }
      }

      // Exponentially damped hero & portrait depth motion
      const y = window.scrollY;
      if (!reduce && homeRef.current) {
        const heroH = homeRef.current.offsetHeight || window.innerHeight;
        const clampedY = Math.min(y, heroH);
        const targetParallax = clampedY * 0.35;
        const dk = 1 - Math.exp(-dt / 0.2);
        scrollSt.parallax += (targetParallax - scrollSt.parallax) * dk;
        homeRef.current.style.backgroundPositionY = `calc(50% + ${
          scrollSt.parallax * 0.45
        }px)`;
        if (homeContentRef.current) {
          const fadeProgress = Math.max(0, 1 - clampedY / (heroH * 0.85));
          homeContentRef.current.style.transform = `translateY(${
            scrollSt.parallax * 0.55
          }px)`;
          homeContentRef.current.style.opacity = String(fadeProgress);
        }
      }

      if (!reduce && portraitRef.current) {
        const rect = portraitRef.current.getBoundingClientRect();
        const viewMid = window.innerHeight / 2;
        const elMid = rect.top + rect.height / 2;
        const offset = Math.max(-18, Math.min(18, (elMid - viewMid) * 0.045));
        const dk = 1 - Math.exp(-dt / 0.22);
        scrollSt.portraitY += (offset - scrollSt.portraitY) * dk;
        portraitRef.current.style.transform = `translateY(${scrollSt.portraitY}px)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", cancelAutoScroll);
      window.removeEventListener("mousedown", cancelAutoScroll);
      window.removeEventListener("keydown", cancelAutoScroll);
      window.removeEventListener("scroll", onNativeScroll);
    };
  }, []);

  // Photography-style staggered mask & expo scroll reveal
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const sections = root.querySelectorAll("section:not(.home)");
    const revealEls = root.querySelectorAll(
      ".bento-card, .box, .experience-card, .portrait-exhibit, .about-details .right, .contact .text"
    );

    if (reduce) {
      sections.forEach((s) => s.classList.add("visible"));
      revealEls.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    sections.forEach((section) => {
      section.classList.add("reveal-ready");
      observer.observe(section);
    });

    revealEls.forEach((el, idx) => {
      const node = el as HTMLElement;
      node.classList.add("reveal-ready");
      node.style.transitionDelay = `${(idx % 4) * 70}ms`;
      observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  // Close mobile menu when clicking outside
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        menuBtnRef.current &&
        !menuBtnRef.current.contains(target) &&
        cancelBtnRef.current &&
        !cancelBtnRef.current.contains(target)
      ) {
        closeMenu();
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isMenuOpen, closeMenu]);

  const openMenu = () => {
    setIsMenuOpen(true);
    document.body.style.overflow = "hidden";
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    e.preventDefault();
    closeMenu();
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      glideToRef.current(
        targetId === "home" ? 0 : targetSection.offsetTop - 72
      );
    }
  };

  const handleScrollTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    glideToRef.current(0);
  };

  const handleStudioMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--gx", `${((px - 0.5) * 48).toFixed(1)}px`);
    el.style.setProperty("--gy", `${((py - 0.5) * 48).toFixed(1)}px`);
    el.style.setProperty("--rx", `${((0.5 - py) * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`);
  };

  const handleStudioLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty("--gx", "0px");
    el.style.setProperty("--gy", "0px");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="home-page" ref={rootRef}>
      {/* Move to up button */}
      <div className="scroll-button">
        <a
          href="#home"
          onClick={handleScrollTop}
          style={{
            display: showScrollTop ? "block" : "none",
            animation: showScrollTop ? "home-fadeInUp 0.5s ease" : undefined,
          }}
        >
          <i className="fas fa-arrow-up"></i>
        </a>
      </div>

      {/* Navigation Menu */}
      <nav
        className={isSticky ? "sticky" : ""}
        style={{
          transform: navHidden ? "translateY(-100%)" : "translateY(0)",
          transition: "transform 0.3s ease",
        }}
      >
        <div
          className={`navbar ${isMenuOpen ? "active" : ""}`}
          ref={navbarRef}
        >
          <a
            href="#home"
            className="nav-brand"
            onClick={(e) => handleNavClick(e, "home")}
          >
            Khushan
          </a>
          <ul className="menu" ref={menuRef}>
            <li>
              <a href="#home" onClick={(e) => handleNavClick(e, "home")}>
                Home
              </a>
            </li>
            <li>
              <a href="#about" onClick={(e) => handleNavClick(e, "about")}>
                About
              </a>
            </li>
            <li>
              <a href="#skills" onClick={(e) => handleNavClick(e, "skills")}>
                Skills
              </a>
            </li>
            <li>
              <a
                href="#work-experience"
                onClick={(e) => handleNavClick(e, "work-experience")}
              >
                Experience
              </a>
            </li>
            <li>
              <a
                href="#services"
                onClick={(e) => handleNavClick(e, "services")}
              >
                More
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => handleNavClick(e, "contact")}>
                Contact
              </a>
            </li>
            <div
              className="cancel-btn"
              ref={cancelBtnRef}
              onClick={closeMenu}
            >
              <i className="fas fa-times"></i>
            </div>
          </ul>
          <div className="media-icons">
            <a
              href="https://github.com/swayamm04"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <i className="fab fa-github"></i>
            </a>
            <a
              href="https://www.linkedin.com/in/khushan-gowda-gh"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <i className="fab fa-linkedin"></i>
            </a>
          </div>
        </div>
        <div className="menu-btn" ref={menuBtnRef} onClick={openMenu}>
          <i className="fas fa-bars"></i>
        </div>
      </nav>

      {/* Home Section Start */}
      <section className="home" id="home" ref={homeRef}>
        <div className="home-content" ref={homeContentRef}>
          <div className="text">
            <div className="text-one" style={{ color: "white" }}>
              Hello,
            </div>
            <div className="text-two" style={{ color: "white" }}>
              {typedTwo}
            </div>
            <div className="text-three">{typedThree}</div>
            <div className="text-four" style={{ color: "white" }}>
              Manipal School of Information Sciences, Manipal
            </div>
          </div>
        </div>
      </section>

      {/* About Section Start */}
      <section className="about" id="about">
        <div className="content">
          <div className="title title-mask">
            <span>About Me</span>
          </div>
          <div className="about-details">
            <div className="left">
              <div
                className="portrait-exhibit"
                ref={portraitRef}
                onMouseMove={handleStudioMove}
                onMouseLeave={handleStudioLeave}
              >
                <div className="about-studio">
                  <div className="about-cutout-clip">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/me.png"
                      alt="Khushan Gowda GH"
                      className="about-cutout"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="right">
              <p>
                M.E. student in Big Data Analytics at Manipal School of
                Information Sciences and a B.E. graduate in Artificial
                Intelligence and Machine Learning from JNN College of
                Engineering, Shimoga. A passionate developer and freelancer with
                experience building and deploying full-stack web applications,
                working with Python, JavaScript, React.js, backend technologies,
                REST APIs and databases. Interested in developing practical
                solutions, exploring emerging technologies and turning ideas
                into real-world applications. Former Chairperson of the JNNCE
                ACM Student Chapter (2024–25), where I led chapter activities
                and organized technical events, coding challenges and
                peer-learning initiatives.
              </p>
              <div className="button">
                <a href="/Resume.pdf" download>
                  <button id="btn-cv">Download CV</button>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* My Skill Section Start */}
      <section className="skills" id="skills">
        <div className="content">
          <div className="title title-mask">
            <span>Technical Skills &amp; More</span>
          </div>

          <div className="skills-bento">
            {/* Software & Testing Bento Card */}
            <div className="bento-card">
              <div className="bento-header">
                <span className="bento-icon">
                  <i className="fas fa-laptop-code"></i>
                </span>
                <div>
                  <h3>Software &amp; Testing</h3>
                  <p>Languages, Backend &amp; Quality Assurance</p>
                </div>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">Programming Languages</span>
                <div className="skill-pills">
                  <span className="skill-pill">Python</span>
                  <span className="skill-pill">C</span>
                </div>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">Software Development</span>
                <div className="skill-pills">
                  <span className="skill-pill">Application Development</span>
                  <span className="skill-pill">Backend Integration</span>
                  <span className="skill-pill">REST APIs</span>
                  <span className="skill-pill">Flask</span>
                  <span className="skill-pill">React.js</span>
                </div>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">Testing &amp; Debugging</span>
                <div className="skill-pills">
                  <span className="skill-pill">Software Testing</span>
                  <span className="skill-pill">Debugging</span>
                  <span className="skill-pill">Data-Driven Testing</span>
                </div>
              </div>
            </div>

            {/* Data, ML & CS Bento Card */}
            <div className="bento-card">
              <div className="bento-header">
                <span className="bento-icon">
                  <i className="fas fa-database"></i>
                </span>
                <div>
                  <h3>Data, ML &amp; CS</h3>
                  <p>Analytics, Machine Learning &amp; Core Foundations</p>
                </div>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">Databases &amp; Tools</span>
                <div className="skill-pills">
                  <span className="skill-pill">MySQL</span>
                  <span className="skill-pill">MongoDB</span>
                  <span className="skill-pill">Linux</span>
                  <span className="skill-pill">Git</span>
                  <span className="skill-pill">Excel</span>
                  <span className="skill-pill">Power BI</span>
                </div>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">Machine Learning</span>
                <div className="skill-pills">
                  <span className="skill-pill">Scikit-learn</span>
                  <span className="skill-pill">NLP</span>
                  <span className="skill-pill">Random Forest</span>
                  <span className="skill-pill">YOLOv8</span>
                  <span className="skill-pill">Matplotlib</span>
                  <span className="skill-pill">Seaborn</span>
                  <span className="skill-pill">Streamlit</span>
                </div>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">CS Fundamentals</span>
                <div className="skill-pills">
                  <span className="skill-pill">
                    Data Structures &amp; Algorithms
                  </span>
                  <span className="skill-pill">
                    Object-Oriented Programming
                  </span>
                  <span className="skill-pill">Computer Networks</span>
                </div>
              </div>
            </div>

            {/* Education Timeline Bento Card */}
            <div className="bento-card">
              <div className="bento-header">
                <span className="bento-icon">
                  <i className="fas fa-graduation-cap"></i>
                </span>
                <div>
                  <h3>Education</h3>
                  <p>Academic Background</p>
                </div>
              </div>

              <div className="edu-timeline">
                <div className="edu-item">
                  <span className="edu-dot"></span>
                  <span className="edu-year">2026 – Present</span>
                  <h4>M.E. in Computer Science (Big Data Analytics)</h4>
                  <p>Manipal School of Information Sciences</p>
                </div>
                <div className="edu-item">
                  <span className="edu-dot"></span>
                  <span className="edu-year">2022 – 2026</span>
                  <h4>B.E. in Artificial Intelligence &amp; Machine Learning</h4>
                  <p>JNN College of Engineering, Shimoga</p>
                </div>
              </div>
            </div>

            {/* Leadership & Hackathons Bento Card */}
            <div className="bento-card">
              <div className="bento-header">
                <span className="bento-icon">
                  <i className="fas fa-award"></i>
                </span>
                <div>
                  <h3>Leadership &amp; Hackathons</h3>
                  <p>Community &amp; Competitive Engineering</p>
                </div>
              </div>

              <div className="leader-callout">
                <span className="leader-role">
                  Chairperson &middot; JNNCE ACM Student Chapter (2024–25)
                </span>
                <p>
                  Led chapter operations and organized technical events, coding
                  challenges and peer mentoring.
                </p>
              </div>

              <div className="skill-group">
                <span className="skill-group-label">
                  Hackathons Participated
                </span>
                <div className="skill-pills">
                  <span className="skill-pill hack-pill">
                    Hacktechfusion 2.0
                  </span>
                  <span className="skill-pill hack-pill">EcoEquify</span>
                  <span className="skill-pill hack-pill">FOSS Hack</span>
                  <span className="skill-pill hack-pill">TechXcelerate</span>
                  <span className="skill-pill hack-pill">SheSecure</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Work Experience Section Start */}
      <section className="work-experience" id="work-experience">
        <div className="content">
          <div className="title title-mask">
            <span>Technical Experience</span>
          </div>
          <div className="experience-details">
            {/* Card for Freelance Web Developer */}
            <Link href="/projects?filter=freelance">
              <div className="experience-card">
                <div className="description">
                  <h3>Freelance Web Developer</h3>
                  <ul className="experience-bullets">
                    <li>
                      Developed websites and web applications for freelance
                      clients.
                    </li>
                  </ul>
                </div>
                <div className="logo-container exp-icon-badge">
                  <i className="fas fa-code"></i>
                </div>
              </div>
            </Link>

            {/* Card for Ekathva Innovations */}
            <a
              href="https://www.ekathvainnovations.com/index"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="experience-card ekathva">
                <div className="description">
                  <h3>Ekathva Innovations — Web Development Intern</h3>
                  <p className="exp-duration">Sep 2024 – May 2025</p>
                  <ul className="experience-bullets">
                    <li>
                      Developed responsive web applications using JavaScript and
                      React.js.
                    </li>
                    <li>
                      Integrated frontend components with backend services
                      through REST APIs.
                    </li>
                    <li>
                      Debugged and resolved software issues while implementing
                      application features.
                    </li>
                    <li>
                      Contributed to multiple production-oriented projects,
                      focusing on integration and performance.
                    </li>
                  </ul>
                </div>
                <div className="logo-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/ekathva.png"
                    alt="Ekathva Innovations"
                    className="logo"
                  />
                </div>
              </div>
            </a>

            {/* Card for Resolute AI Softwares */}
            <a
              href="https://resoluteaisoftware.in/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="experience-card resoluteai">
                <div className="description">
                  <h3>Resolute AI Softwares — Data Science Intern</h3>
                  <p className="exp-duration">May 2024 – Nov 2024</p>
                  <ul className="experience-bullets">
                    <li>
                      Collaborated with the QA team on data-driven software
                      testing and analysis.
                    </li>
                    <li>
                      Applied exploratory data analysis and machine learning
                      techniques to project workflows.
                    </li>
                    <li>
                      Built data visualizations using Python, Matplotlib,
                      Seaborn and Power BI.
                    </li>
                  </ul>
                </div>
                <div className="logo-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/resolute.webp"
                    alt="Resolute AI Softwares"
                    className="logo"
                  />
                </div>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* My Services Section Start */}
      <section className="services" id="services">
        <div className="content">
          <div className="title title-mask">
            <span>More Things</span>
          </div>
          <div className="boxes">
            <div className="box box-projects">
              <Link href="/projects">
                <div className="icon">
                  <i className="fas fa-desktop"></i>
                </div>
                <div className="topic">Technical Projects</div>
                <p>
                  Transforming ideas into practical software and AI/ML
                  solutions, combining full-stack development and data-driven
                  engineering to tackle real-world challenges.
                </p>
              </Link>
            </div>
            <div className="box box-photography">
              <Link href="/photography">
                <div className="icon">
                  <i className="fas fa-camera-retro"></i>
                </div>
                <div className="topic">Photography</div>
                <p>
                  Transforming everyday scenes into visual stories, combining
                  creativity and technique through a curated photography
                  gallery.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Me section Start */}
      <section className="contact" id="contact">
        <div className="content">
          <div className="title title-mask">
            <span>Contact Me</span>
          </div>
          <div className="text">
            <div className="topic">Does my bio stand out?</div>
            <p>
              Shimoga, Karnataka &bull;{" "}
              <a href="tel:+918861153565">+91-8861153565</a> &bull;{" "}
              <a href="mailto:khushangh18@gmail.com">khushangh18@gmail.com</a>
            </p>
            <p className="contact-links">
              <a
                href="https://www.linkedin.com/in/khushan-gowda-gh"
                target="_blank"
                rel="noopener noreferrer"
              >
                linkedin.com/in/khushan-gowda-gh
              </a>{" "}
              &bull;{" "}
              <a
                href="https://github.com/swayamm04"
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/swayamm04
              </a>
            </p>
            <div className="button">
              <a href="mailto:khushangh18@gmail.com">
                <button id="btn-connect">Let Us Connect</button>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
