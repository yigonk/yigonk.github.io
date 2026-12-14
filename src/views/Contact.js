import React, { useEffect, useRef, useState } from "react";
import { SectionHeading, BlueprintArrow } from "../components/BlueprintArrow";

// Assembled only at runtime on user interaction to deter automated scrapers
const EMAIL_PARTS = [121, 105, 103, 111, 110, 46, 107, 105, 109, 49];
const DOMAIN_PARTS = [103, 109, 97, 105, 108, 46, 99, 111, 109];

const getContactEmail = () =>
  `${String.fromCharCode(...EMAIL_PARTS)}@${String.fromCharCode(...DOMAIN_PARTS)}`;

const Contact = () => {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = f.get("name");
    const email = f.get("email");
    const message = f.get("message");
    const to = getContactEmail();
    const subject = encodeURIComponent(`[Portfolio] Message from ${name}`);
    const body = encodeURIComponent(`From: ${name} <${email}>\n\n${message}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  };

  const handleDirectEmail = async () => {
    const address = getContactEmail();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(address);
        setCopied(true);
        if (copyTimerRef.current) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 2600);
        return;
      } catch {
        // Fallback to mail client if clipboard is blocked
      }
    }
    window.location.href = `mailto:${address}`;
  };

  return (
    <section id="contact" className="section contact" aria-label="Contact">
      <SectionHeading className="contact__heading">Contact</SectionHeading>

      {/* Two columns directly under the title */}
      <div className="contact__inner">
        {/* LEFT: privacy-conscious direct links */}
        <div className="contact__intro">
          <ul className="contact__list" aria-label="Direct contact">
            <li>
              <a
                href="https://www.linkedin.com/in/kim-yigon/"
                target="_blank"
                rel="noopener noreferrer"
                className="contact__link bp-link"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                >
                  <path
                    fill="currentColor"
                    d="M6.94 8.5H4V20h2.94V8.5ZM5.47 7.16a1.71 1.71 0 1 0 0-3.42 1.71 1.71 0 0 0 0 3.42ZM20 20h-2.92v-5.57c0-1.33-.02-3.05-1.86-3.05-1.87 0-2.16 1.46-2.16 2.96V20H10.1V8.5h2.8v1.57h.04c.39-.73 1.36-1.5 2.8-1.5 2.99 0 3.55 1.97 3.55 4.53V20Z"
                  />
                </svg>
                <span>Connect on LinkedIn</span>
                <BlueprintArrow />
              </a>
            </li>
            <li>
              <button
                type="button"
                className="contact__link contact__link--btn bp-link"
                onClick={handleDirectEmail}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                >
                  <path
                    fill="currentColor"
                    d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 2-8 7L4 6h16Z"
                  />
                </svg>
                <span className="contact__copyLabel">
                  <span
                    className={`contact__copyText${copied ? " is-hidden" : ""}`}
                    aria-hidden={copied}
                  >
                    <span>Copy email address</span>
                    <BlueprintArrow />
                  </span>
                  <span
                    className={`contact__copyText contact__copyStatus${copied ? "" : " is-hidden"}`}
                    aria-live="polite"
                  >
                    {copied && (
                      <>
                        <span>Email copied!</span>
                        <BlueprintArrow />
                      </>
                    )}
                  </span>
                </span>
              </button>
            </li>
          </ul>
        </div>

        {/* RIGHT: form card */}
        <div
          className="contact__card"
          role="region"
          aria-label="Send a message"
        >
          <form className="form" onSubmit={onSubmit}>
            <div className="grid2">
              <label className="field">
                <span className="label">Name</span>
                <input
                  className="input"
                  type="text"
                  name="name"
                  placeholder="Your name"
                  required
                />
              </label>
              <label className="field">
                <span className="label">Email</span>
                <input
                  className="input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                />
              </label>
            </div>
            <label className="field">
              <span className="label">Message</span>
              <textarea
                className="textarea"
                name="message"
                placeholder="Your message"
                required
              />
            </label>
            <div className="contact__actions">
              <button className="btn" type="submit">
                Send message
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
