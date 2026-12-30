import React, { useContext, useEffect, useState } from "react";
import Skills from "./Skills";
import Projects from "./Projects";
import Testimonials from "./Testimonials";
import Resume from "./Resume";
import Hero from "./Hero";
import About from "./About";
import AppContext from "./context/AppContext";
import Services from "./Services";
import ContactSection from "./ContactSection";
import Aos from "aos";
import "aos/dist/aos.css";
import Chatbot from "./Chatbot";

function V2content({ locale }) {
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    Aos.init({ duration: 1000 });
  }, []);

  const contextData = useContext(AppContext);
  let darkmode = contextData.darkmode.darkTheme;

  return (
    <div
      className={`portfolio-theme portfolio-theme--${
        darkmode ? "dark" : "light"
      }`}
    >
      <div className="Twrapper">
        <Hero onAskRafaBot={() => setIsChatOpen(true)} />
        <About />
        <Services />
        <Skills />
        <Projects locale={locale} />
        <Resume />
        {/* RV: UNCHECK THIS ONE WHEN YOU HAVE REVIEWS */}
        {/* <Testimonials /> */}
        <ContactSection />
        <Chatbot
          locale={locale ? "en" : "es"}
          isOpen={isChatOpen}
          onOpenChange={setIsChatOpen}
        />
      </div>
    </div>
  );
}

export default V2content;
