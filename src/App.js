import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import { useGravityIcons } from "./gravity.js";
import "./App.css";
import BlogPostPage from "./BlogPostPage.js";
import AboutMe from "./AboutMe.js";

const ICONS = [
  "css.svg",
  "django.svg",
  "flask.svg",
  "git.svg",
  "html.svg",
  "hugging-face.svg",
  "java.svg",
  "js.svg",
  "kotlin.svg",
  "mysql.svg",
  "nodejs.svg",
  "numpy.svg",
  "pandas.svg",
  "python.svg",
  "react.svg",
  "spring.svg",
  "sqlite.svg",
  "tailwind.svg",
  "typescript.svg",
  "zig.svg",
  "json.svg",
  "jest.svg",
  "aws.svg",
  "nextjs.svg",
  "supabase.svg",
  "docker.svg",
  "php.svg",
  "jquery.svg",
  "linux.svg"
];

export const PROJECTS = [
      {
    slug: "capstone-CRM-project",
    name: "Medical Device Company CRM: Senior Capstone",
    description:
      "A full stack CRM in order to manage business data and enforce business logic rules",
    technologies: ["PHP","SQL","Javascript", "Jquery"],
    githubUrl: "https://github.com/TrevorReedy/CS_Capstone_CRM",
    blog: {
      owner: "TrevorReedy",
      repo: "CS_Capstone_CRM",
      branch: "main",
      folder: "content/blog",
      file: "blog.md",
    },
  },
    {
    slug: "the-finals-combat-simulator",
    name: "The Finals FPS Combat Simulator",
    description:
      "A simulator for the FPS game The Finals to help players understand the complex combat mechanics and optimize their strategies",
    technologies: ["Javascript", "Jest"],
    githubUrl: "https://github.com/TrevorReedy/FinalsCombatSim",
    demo:"https://trevorreedy.github.io/FinalsCombatSim/",
    blog: {
      owner: "TrevorReedy",
      repo: "FinalsCombatSim",
      branch: "main",
      folder: "content/blog",
      file: "blog.md",
    },
  },
  {
    slug: "ziggit",
    name: "ZigGit",
    description: "A zig based CLI tool for git automation for new users",
    technologies: ["Zig", "GIT"],
    githubUrl: "https://github.com/TrevorReedy/ZigGit",
    blog: {
      owner: "TrevorReedy",
      repo: "ZigGit",
      branch: "main",
      folder: "content/blog",
      file: "blog.md",
    },
  },
  {
    slug: "go-game-engine",
    name: "GO Game Engine",
    description: "A graphical interface to play the game of GO with complete scoring",
    technologies: ["Java", "Swing"],
    githubUrl: "https://github.com/TrevorReedy/GO_Game_Engine/tree/main",
    blog: {
      owner: "TrevorReedy",
      repo: "GO_Game_Engine",
      branch: "main",
      folder: "content/blog",
      file: "blog.md",
    },
  },
  {
    slug: "mobile-sentrix-price-calc",
    name: "Mobile Sentrix Price Calculator",
    description:
      "A in house tool for CPR to use to calculate labor prices and to give reliable, fast, knowledge based quotes",
    technologies: ["Javascript", "Jest"],
    githubUrl: "https://github.com/TrevorReedy/mobile_sentrix-price-tool",
    blog: {
      owner: "TrevorReedy",
      repo: "mobile_sentrix-price-tool",
      branch: "main",
      folder: "content/blog",
      file: "blog.md",
    },
  },


];

function Home() {
  useEffect(() => {
    document.title = "Trevor Reedy | Software Engineer";
  }, []);

  const containerRef = useRef(null);
  const [scrollPhysicsEnabled, setScrollPhysicsEnabled] = useState(true);

  // All the floating-icon / Matter.js physics lives in gravity.js
  const iconsLoaded = useGravityIcons(containerRef, ICONS, scrollPhysicsEnabled);

  function resetView() {
    window.scrollTo(0, 0);
  }

  return (
    <div className="App">
      <div className="icon-container" ref={containerRef}></div>




<div className="physics-toggle-wrapper">
  <img
    className="physics-toggle-icon"
    width="50"
    height="50"
    src={scrollPhysicsEnabled ? "/toggleStates/gravity.svg" : "/toggleStates/zeroGravity.svg"}
    alt={scrollPhysicsEnabled ? "Scroll physics enabled" : "Scroll physics disabled"}
  />

  <label className="switch" title="Toggle scroll physics">
    <input
      type="checkbox"
      checked={scrollPhysicsEnabled}
      onChange={() => setScrollPhysicsEnabled((enabled) => !enabled)}
    />
    <span className="slider"></span>
  </label>

</div>




      <section className="hero-section">
        <header className="App-header">
          <h1>Trevor Reedy</h1>
          <p>Software Developer</p>
          <div className="loading-indicator">
            {!iconsLoaded && <p>Loading icons...</p>}
          </div>
        </header>
      </section>

      <AboutMe />

      <section className="projects-section" id="projects">
        <div className="section-content">
          <h2>My Projects</h2>
          <div className="projects-grid">
            {PROJECTS.map((project, index) => (
              <div key={index} className="project-card">
                <h3>{project.name}</h3>
                <p>{project.description}</p>

                <div className="tech-tags">
                  {project.technologies.map((tech, techIndex) => (
                    <span key={techIndex} className="tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="project-links">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                  >
                    GitHub
                  </a>

                  {project.blog && (
                    <Link
                      to={`/blog/${project.slug}`}
                      onClick={resetView}
                      className="project-link blog"
                    >
                      Blog
                    </Link>
                  )}
                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link demo"
                    >
                      Demo
                    </a>
                  )}

                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div className="section-content">
          <h2>Get In Touch</h2>
          <div className="contact-content">
            <div className="contact-info">
              <p>
                I'm always interested in new opportunities, collaborations, and
                interesting problems. Tell me what you're working on and how I can help.
              </p>

              <div className="contact-links">
                <a href="mailto:trevinator001@gmail.com" className="contact-link">
                  📧 trevinator001@gmail.com
                </a>
                <a
                  href="https://www.linkedin.com/in/trevor-reedy-244711207/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link"
                >
                  💼 LinkedIn
                </a>
                <a
                  href="https://github.com/trevorreedy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link"
                >
                  💻 GitHub
                </a>
              </div>
            </div>

            <div className="contact-form-wrapper">
              <div className="contact-form-card">
                <h3>Send a Message</h3>
                <p className="contact-form-subtitle">
                  Drop a quick note about your project, opportunity, or idea.
                </p>

                <form
                  className="contact-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.target;
                    const data = new FormData(form);

                    const name = data.get("name") || "";
                    const email = data.get("email") || "";
                    const message = data.get("message") || "";

                    const subject = `Portfolio Contact from ${name || "Visitor"}`;
                    const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;

                    window.location.href = `mailto:trevinator001@gmail.com?subject=${encodeURIComponent(
                      subject
                    )}&body=${encodeURIComponent(body)}`;

                    form.reset();
                  }}
                >
                  <div className="form-row">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Your name"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="you@email.com"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <label htmlFor="message">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      rows="4"
                      placeholder="Tell me what you're working on..."
                      required
                    />
                  </div>

                  <button type="submit" className="contact-submit">
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
    </Routes>
  );
}