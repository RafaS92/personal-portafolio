import React, { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { LOCALES } from "../i18n/locales";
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

const samples = [
  {
    name: "Maya Chen", avatar: "women-01",
    oneWord: { en: "Observant", es: "Observador" },
    en: ["Product designer", "Rafa caught the detail we had all missed and made the fix feel simple. He noticed the error message disappeared as soon as a customer started correcting their address."],
    es: ["Diseñadora de producto", "Rafa vio el detalle que se nos había pasado y encontró una solución sencilla. Notó que el mensaje de error desaparecía en cuanto el cliente empezaba a corregir su dirección."],
  },
  {
    name: "Leo Santos", avatar: "men-02",
    oneWord: { en: "Thoughtful", es: "Considerado" },
    en: ["Engineering lead", "I could hand his code to a new teammate and they could pick it up that afternoon. The setup notes explained why we had made each decision, and the examples gave our newest developer a way to test her first change before sharing it with the team."],
    es: ["Líder de ingeniería", "Podía pasarle su código a alguien nuevo y esa misma tarde ya podía trabajar con él. Las notas explicaban por qué habíamos tomado cada decisión, y los ejemplos le permitieron a nuestra nueva compañera probar su primer cambio antes de compartirlo con el equipo."],
  },
  {
    name: "Nina Park", avatar: "women-03",
    oneWord: { en: "Adaptable", es: "Adaptable" },
    en: ["Product manager", "When the scope changed, Rafa showed us what we could ship that week. He brought two working versions to our planning call, so we could try each one before deciding."],
    es: ["Gerente de producto", "Cuando cambió el alcance, Rafa nos mostró qué podíamos entregar esa semana. Llevó dos versiones a la reunión para que pudiéramos probarlas antes de decidir."],
  },
  {
    name: "Alex Rivera", avatar: "men-04",
    oneWord: { en: "Patient", es: "Paciente" },
    en: ["Frontend developer", "We walked through the bug together. I left knowing how to spot it next time. He let me drive while we traced the first failing request back to the form."],
    es: ["Desarrollador frontend", "Revisamos el error juntos. Aprendí a reconocerlo para la próxima vez. Me dejó al teclado mientras rastreábamos la primera petición fallida hasta el formulario."],
  },
  {
    name: "Iris Vega", avatar: "women-05",
    oneWord: { en: "Resourceful", es: "Ingenioso" },
    en: ["QA engineer", "Rafa turned my screen recording into a tiny test case. We could finally reproduce the issue on every run."],
    es: ["Ingeniera de QA", "Rafa convirtió mi grabación de pantalla en una prueba mínima. Por fin pudimos reproducir el problema en cada intento."],
  },
  {
    name: "Tomás Gil", avatar: "men-06",
    oneWord: { en: "Clear", es: "Claro" },
    en: ["Data analyst", "He sat with me while I ran the report. One small change to the filters saved me a spreadsheet export every Friday."],
    es: ["Analista de datos", "Se sentó conmigo mientras preparaba el informe. Un pequeño ajuste a los filtros me ahorró una exportación a Excel cada viernes."],
  },
  {
    name: "Sara Luna", avatar: "women-07",
    oneWord: { en: "Curious", es: "Curioso" },
    en: ["UX researcher", "Rafa asked to watch a customer try the prototype. The question he asked afterward changed how we named the first step."],
    es: ["Investigadora de UX", "Rafa quiso ver cómo un cliente usaba el prototipo. La pregunta que hizo después nos llevó a cambiar el nombre del primer paso."],
  },
  {
    name: "Mateo Ríos", avatar: "men-08",
    oneWord: { en: "Reliable", es: "Confiable" },
    en: ["Project lead", "Before launch, Rafa walked our support team through the new flow. They had screenshots ready when the first question came in."],
    es: ["Líder de proyecto", "Antes del lanzamiento, Rafa le enseñó el nuevo flujo al equipo de soporte. Ya tenían capturas listas cuando llegó la primera pregunta."],
  },
  {
    name: "Eva Mora", avatar: "women-09",
    oneWord: { en: "Collaborative", es: "Colaborativo" },
    en: ["Content designer", "We tried the Spanish copy together on a narrow screen. Rafa made room for the longer labels without making me shorten them."],
    es: ["Diseñadora de contenido", "Probamos los textos en español en una pantalla pequeña. Rafa les dio espacio a las etiquetas largas sin pedirme que las recortara."],
  },
  {
    name: "Dani Paz", avatar: "men-10",
    oneWord: { en: "Thorough", es: "Minucioso" },
    en: ["Developer", "Rafa tried the import with an empty file before our demo. We caught a confusing message and fixed it that morning."],
    es: ["Desarrollador", "Antes de la demo, Rafa probó la importación con un archivo vacío. Encontramos un mensaje confuso y lo corregimos esa misma mañana."],
  },
];

function quotePreview(text) {
  const limit = 225;
  if (text.length <= limit) return text;
  const words = text.slice(0, limit + 1).replace(/\S+$/u, "").trimEnd();
  return words ? words + "…" : "";
}

export default function Testimonials() {
  const { locale, formatMessage } = useIntl();
  const language = locale === LOCALES.SPANISH ? "es" : "en";
  const track = useRef(null);
  const frame = useRef(0);
  const stopped = useRef(false);

  const dialog = useRef(null);
  const [reading, setReading] = useState(null);

  useEffect(() => {
    if (reading) dialog.current.showModal();
  }, [reading]);

  function stop() {
    stopped.current = true;
    cancelAnimationFrame(frame.current);
  }

  useEffect(() => {
    const row = track.current;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!motion || reading) return;
    let visible = !window.IntersectionObserver;
    let previousTime;
    let position = row.scrollLeft;

    function animate(time) {
      if (stopped.current || motion.matches) return;
      const cycle = row.children[samples.length].offsetLeft;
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
  }, [reading]);

  function move(direction) {
    stop();
    const row = track.current;
    const cycle = row.children[samples.length].offsetLeft;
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
      <div className="testimonials__track" ref={track} tabIndex={0}
        role="group" aria-labelledby="testimonials-heading">
        {[false, true].map(duplicate => samples.map((item, index) => {
          const [role, quote] = item[language];
          const preview = quotePreview(quote);
          return (
            <figure key={item.name + duplicate} aria-hidden={duplicate || undefined}>
              <div className="testimonials__titlebar" aria-hidden="true">
                <i />{filenames[index]}
              </div>
              <small className="testimonials__word-label">{formatMessage({ id: "testimonials.inOneWord" })}</small>
              <strong className="testimonials__word"><span aria-hidden="true">{"// "}</span>{item.oneWord[language]}</strong>
              {preview && <blockquote>“{preview}”</blockquote>}
              <figcaption>
                {preview !== quote && (
                  <button type="button" className="hero-button hero-button-chat testimonials__action" tabIndex={duplicate ? -1 : 0}
                    aria-haspopup="dialog" onClick={() => setReading(item)}>
                    {formatMessage({ id: "testimonials.read" })} <span aria-hidden="true">→</span>
                  </button>
                )}
                <div className="testimonials__byline">
                  <img src={'/images/portraits/' + item.avatar + '.svg'} alt="" width="44" height="44" />
                  <div><strong>{item.name}</strong><small>{role}</small></div>
                </div>
              </figcaption>
            </figure>
          );
        }))}
      </div>
      <div className="testimonials__controls">
        <button type="button" className="hero-button hero-button-chat" onClick={() => move(-1)} aria-label={formatMessage({ id: "testimonials.previous" })}>←</button>
        <button type="button" className="hero-button hero-button-chat" onClick={() => move(1)} aria-label={formatMessage({ id: "testimonials.next" })}>→</button>
      </div>
      <dialog ref={dialog} className="testimonials__dialog" aria-labelledby="testimonial-author"
        onClose={() => setReading(null)}>
        {reading && <>
          <header className="testimonials__author">
            <img src={'/images/portraits/' + reading.avatar + '.svg'} alt="" width="56" height="56" />
            <div>
              <h3 id="testimonial-author">{reading.name}</h3>
              <small>{reading[language][0]}</small>
            </div>
          </header>
          <small className="testimonials__word-label">{formatMessage({ id: "testimonials.inOneWord" })}</small>
          <strong className="testimonials__word">{reading.oneWord[language]}</strong>
          <blockquote>{reading[language][1]}</blockquote>
          <button type="button" className="hero-button hero-button-chat testimonials__action" onClick={() => dialog.current.close()}>
            {formatMessage({ id: "testimonials.close" })}
          </button>
        </>}
      </dialog>
    </section>
  );
}
