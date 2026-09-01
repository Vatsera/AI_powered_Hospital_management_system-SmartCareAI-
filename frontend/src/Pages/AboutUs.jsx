import React from "react";
import Hero from "../components/Hero";
import Biography from "../components/Biography";
const AboutUs = () => {
  return (
    <>
      <Hero
        badge={"About SmartCare AI"}
        title={"Learn More About Us | SmartCare AI"}
        description={
          "We're reimagining how patients find care — pairing experienced doctors with AI-driven guidance so you can get booked with the right specialist faster, without the guesswork."
        }
        imageUrl={"/about.png"}
      />
      <Biography imageUrl={"/whoweare.png"} />
    </>
  );
};

export default AboutUs;