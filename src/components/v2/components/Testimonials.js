import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { LOCALES } from "../i18n/locales";
import { reviewsApiUrl } from "./reviews/recommendations";
import { portraitUrl } from "./reviews/avatars";
import "./Testimonials.css";

const filenames = [
  "goodVibes.js",
  "trustMeBro.js",
  "noComplaints.js",
  "honestReview.js",
  "missionPass.js",
  "testimonial.js",
  "canConfirm.js",
  "willHireAgain.js",
  "passTheVibeCheck.js",
  "notAPlotTwist.yes",
];

function quotePreview(text) {
  const limit = 225;
  if (text.length <= limit) return text;
  const words = text.slice(0, limit + 1).replace(/\S+$/u, "").trimEnd();
  return words ? words + "…" : "";
}

export default function Testimonials() {
  const { locale } = useIntl();
  const language = locale === LOCALES.SPANISH ? "es" : "en";
  return <TestimonialsFeed key={language} language={language} />;
}

function TestimonialsFeed({ language }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(reviewsApiUrl + '/testimonials?lang=' + language, { signal: controller.signal });
        if (!response.ok) return;
        const { testimonials } = await response.json();
        if (!controller.signal.aborted && Array.isArray(testimonials)) setItems(testimonials);
      } catch {
        // The rest of the homepage remains available when the reviews service is offline.
      }
    }
    load();
    return () => controller.abort();
  }, [language]);
  return items.length ? <Carousel items={items} /> : null;
}

function Avatar({ avatar, size }) {
  if (!avatar) return null;
  const src = avatar.kind === "gallery" ? portraitUrl(avatar.id) : avatar.thumbnail;
  return <img src={src} alt="" width={size} height={size} />;
}

function Carousel({ items }) {
  const { formatMessage } = useIntl();
  const [overflow, setOverflow] = useState(false);
  const track = useRef(null);
  const frame = useRef(0);
  const stopped = useRef(false);

  const dialog = useRef(null);
  const [reading, setReading] = useState(null);

  useEffect(() => {
    if (reading) dialog.current.showModal();
  }, [reading]);

  useLayoutEffect(() => {
    const row = track.current;
    function measure() {
      const last = row.children[items.length - 1];
      const needsScroll = last.offsetLeft + last.offsetWidth > row.clientWidth + 1;
      if (!needsScroll) row.scrollLeft = 0;
      setOverflow(needsScroll);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    observer.observe(row.firstElementChild);
    return () => observer.disconnect();
  }, [items]);

  function stop() {
    stopped.current = true;
    cancelAnimationFrame(frame.current);
  }

  useEffect(() => {
    const row = track.current;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!overflow || !motion || reading) return;
    let visible = !window.IntersectionObserver;
    let previousTime;
    let position = row.scrollLeft;

    function animate(time) {
      if (stopped.current || motion.matches) return;
      const cycle = row.children[items.length].offsetLeft;
      if (cycle) {
        position = (position + Math.min(time - (previousTime || time), 50) * 0.024) % cycle;
        row.scrollLeft = position;
      }
      previousTime = time;
      frame.current = requestAnimationFrame(animate);
    }

    function updateMotion() {
      cancelAnimationFrame(frame.current);
      previousTime = undefined;
      if (visible && !motion.matches && !stopped.current) frame.current = requestAnimationFrame(animate);
    }
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    });
    observer?.observe(row);
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      cancelAnimationFrame(frame.current);
      observer?.disconnect();
      motion.removeEventListener("change", updateMotion);
    };
  }, [reading, overflow, items.length]);

  function move(direction) {
    stop();
    const row = track.current;
    const cycle = row.children[items.length].offsetLeft;
    const step = row.children[1].offsetLeft;
    if (!cycle || !step) return;
    let start = row.scrollLeft % cycle;
    if (direction < 0 && start < step) start += cycle;
    row.scrollLeft = start;
    row.scrollTo({
      left: start + direction * step,
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth",
    });
  }

  return (
    <section className="testimonials" aria-labelledby="testimonials-heading" onTouchStart={stop}>
      <header className="testimonials__header">
        <h1 id="testimonials-heading">{formatMessage({ id: "testimonials.heading" })}</h1>
        <small>{formatMessage({ id: "testimonials.intro" })}</small>
      </header>
      <div className="testimonials__track" ref={track} tabIndex={overflow ? 0 : undefined}
        role="group" aria-labelledby="testimonials-heading">
        {(overflow ? [false, true] : [false]).map(duplicate => items.map((item, index) => {
          const { title: role, quote } = item;
          const preview = quotePreview(quote);
          return (
            <figure key={item.id + String(duplicate)} aria-hidden={duplicate || undefined}>
              <div className="testimonials__titlebar" aria-hidden="true">
                <i />{filenames[index]}
              </div>
              <small className="testimonials__word-label">{formatMessage({ id: "testimonials.inOneWord" })}</small>
              <strong className="testimonials__word"><span aria-hidden="true">{"// "}</span>{item.oneWord}</strong>
              {preview && <blockquote>“{preview}”</blockquote>}
              <figcaption>
                {preview !== quote && (
                  <button type="button" className="hero-button hero-button-chat testimonials__action" tabIndex={duplicate ? -1 : 0}
                    aria-haspopup="dialog" onClick={() => setReading(item)}>
                    {formatMessage({ id: "testimonials.read" })} <span aria-hidden="true">→</span>
                  </button>
                )}
                <div className="testimonials__byline">
                  <Avatar avatar={item.avatar} size={44} />
                  <div><strong>{item.name}</strong><small>{role}</small></div>
                </div>
              </figcaption>
            </figure>
          );
        }))}
      </div>
      {overflow && <div className="testimonials__controls">
        <button type="button" className="hero-button hero-button-chat" onClick={() => move(-1)} aria-label={formatMessage({ id: "testimonials.previous" })}>←</button>
        <button type="button" className="hero-button hero-button-chat" onClick={() => move(1)} aria-label={formatMessage({ id: "testimonials.next" })}>→</button>
      </div>}
      <dialog ref={dialog} className="testimonials__dialog" aria-labelledby="testimonial-author"
        onClose={() => setReading(null)}>
        {reading && <>
          <header className="testimonials__author">
            <Avatar avatar={reading.avatar} size={56} />
            <div>
              <h3 id="testimonial-author">{reading.name}</h3>
              <small>{reading.title}</small>
            </div>
          </header>
          <small className="testimonials__word-label">{formatMessage({ id: "testimonials.inOneWord" })}</small>
          <strong className="testimonials__word">{reading.oneWord}</strong>
          <blockquote tabIndex={0}>{reading.quote}</blockquote>
          <button type="button" className="hero-button hero-button-chat testimonials__action" onClick={() => dialog.current.close()}>
            {formatMessage({ id: "testimonials.close" })}
          </button>
        </>}
      </dialog>
    </section>
  );
}
