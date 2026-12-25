import React, { useEffect, useRef, useState } from 'react';
import './developer.css';

const FILES = `${import.meta.env.BASE_URL}developer`;
const EMAIL = 'vonamala.pranay@gmail.com';

const WORK = [
  ['Infosys Springboard', 'AI intern'],
  ['10X Technologies', 'AI/ML, model training and full-stack engineering intern'],
  ['VIT Vellore', 'B.Tech in Computer Science, Information Security, 2024 to 2028'],
];

const PROJECTS = [
  ['Textora', 'Turns video into text you can read, search and export, on your own computer', 'textora-engine'],
  ['Sentinel AI', 'Checks suspicious messages, links and files, and shows the evidence for each verdict', 'sentinel-ai'],
  ['FluxV2X', 'Finds unusual traffic in networks, including those between vehicles', 'flux-v2x'],
  ['Trafiora', 'Diagnoses slow and unreliable database workloads', 'trafiora'],
  ['SupportFlow AI', 'Answers customer support questions, and asks a person to approve when needed', 'supportflow-ai'],
  ['Spendly', 'Tracks spending, budgets and savings goals', 'spendly'],
];

const LINKS = [
  ['Email', EMAIL, `mailto:${EMAIL}`],
  ['LinkedIn', 'pranay-kumar-vonamala', 'https://www.linkedin.com/in/pranay-kumar-vonamala/'],
  ['GitHub', 'Pranay-Kumar-02', 'https://github.com/Pranay-Kumar-02'],
  ['LeetCode', 'Pranayyy_', 'https://leetcode.com/u/Pranayyy_/'],
];

/** The developer of Veyra: work, other projects and ways to get in touch. */
const DeveloperPage: React.FC = () => {
  const page = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const contact = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import('./scene').then(
      ({ startScene }) => { if (!gone) stop = startScene(page.current!, canvas.current!, `${FILES}/studio_small_09_1k.hdr`); },
      (error) => console.warn('The 3D view is not available', error),
    );
    return () => { gone = true; stop?.(); };
  }, []);

  const write = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const part = (name: string) => encodeURIComponent(String(data.get(name)).trim());
    window.location.href = `mailto:${EMAIL}?subject=${part('subject')}&body=${part('message')}`;
    setOpened(true);
  };

  return (
    <div className="dev" ref={page}>
      <section className="dev-top">
        <div className="dev-words">
          <div className="dev-photo">
            <img src={`${FILES}/pranay.jpg`} width={460} height={460} alt="Pranay holding up a motorcycle helmet" />
          </div>
          <h1>Pranay Kumar Vonamala</h1>
          <p>
            I made Veyra. I study computer science at VIT Vellore, specializing in information security, and I build
            software where AI and security meet.
          </p>
          <div className="dev-actions">
            <button type="button" className="btn btn-primary" onClick={() => contact.current?.scrollIntoView({ block: 'start' })}>
              Get in touch
            </button>
            <a className="btn btn-secondary" href="https://pranay-kumar-vonamala.vercel.app/" target="_blank" rel="noopener noreferrer">
              See my portfolio
            </a>
          </div>
        </div>
        <div className="dev-object" aria-hidden="true">
          <canvas ref={canvas} />
        </div>
      </section>

      <section className="dev-part">
        <h2>What I do</h2>
        <dl className="dev-rows">
          {WORK.map(([place, role]) => (
            <div key={place}>
              <dt>{place}</dt>
              <dd>{role}</dd>
            </div>
          ))}
          <div>
            <dt>Open source</dt>
            <dd>
              Fixes merged into <a href="https://github.com/secdev/scapy/pull/5368" target="_blank" rel="noopener noreferrer">Scapy</a>{' '}
              and <a href="https://github.com/ogx-ai/ogx/pull/7264" target="_blank" rel="noopener noreferrer">OGX</a>
            </dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>Hyderabad, India</dd>
          </div>
        </dl>
      </section>

      <section className="dev-part">
        <h2>Other things I've built</h2>
        <ul className="dev-rows dev-projects">
          {PROJECTS.map(([name, about, repository]) => (
            <li key={name}>
              <a href={`https://github.com/Pranay-Kumar-02/${repository}`} target="_blank" rel="noopener noreferrer">
                <strong>{name}</strong>
                <span>{about}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="dev-part dev-contact" ref={contact}>
        <div>
          <h2>Get in touch</h2>
          <p>Write to me about an internship, working together, or a problem in Veyra.</p>
          <ul className="dev-links">
            {LINKS.map(([name, label, address]) => (
              <li key={name}>
                <span>{name}</span>
                <a href={address} {...(address.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
        <form onSubmit={write}>
          <label htmlFor="dev-subject">Subject</label>
          <input id="dev-subject" name="subject" autoComplete="off" required maxLength={150} />
          <label htmlFor="dev-message">Message</label>
          <textarea id="dev-message" name="message" rows={6} required maxLength={1500} />
          <button type="submit" className="btn btn-primary">Open in your email app</button>
          <p role="status">
            {opened ? `If no email app opened, write to ${EMAIL}.` : "You send it yourself from there. This page doesn't keep what you write."}
          </p>
        </form>
      </section>
      <p className="dev-credit">
        Studio lighting from <a href="https://polyhaven.com" target="_blank" rel="noopener noreferrer">Poly Haven</a>
      </p>
    </div>
  );
};

export default DeveloperPage;
