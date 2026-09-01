import React, { useContext } from "react";
import Hero from "../components/Hero";
import Biography from "../components/Biography";
import MessageForm from "../components/MessageForm";
import Departments from "../components/Departments";

const Home = () => {
  return (
    <>
      <Hero
        badge={"AI-Powered Healthcare Platform"}
        title={
          "Welcome to SmartCare AI | Your Trusted Healthcare Partner"
        }
        description={
          "SmartCare AI brings trusted doctors and smart technology together in one place. Book appointments across 19+ specialties in minutes, describe your symptoms to our AI Care Guide for an instant department and doctor recommendation, and track every appointment's status right from your dashboard — healthcare made simpler, faster, and more personal."
        }
        imageUrl={"/hero.png"}
        showCtas={true}
        showStats={true}
      />
      <Biography imageUrl={"/about.png"} />
      <Departments />
      <MessageForm />
    </>
  );
};

export default Home;