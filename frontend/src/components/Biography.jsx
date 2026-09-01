import React from "react";
import { FaCircleCheck } from "react-icons/fa6";

const highlights = [
  "24/7 Emergency & Critical Care",
  "Certified & Experienced Specialists",
  "AI-Powered Doctor Recommendations",
  "Personalized, Patient-First Approach",
];

const Biography = ({ imageUrl }) => {
  return (
    <>
      <div className="container biography">
        <div className="banner">
          <div className="biography-image-frame">
            <img src={imageUrl} alt="whoweare" />
          </div>
        </div>
        <div className="banner">
          <p className="biography-eyebrow">Biography</p>
          <h3>Who We Are</h3>
          <p>
            SmartCare AI is committed to delivering compassionate,
            high-quality healthcare made simple. Our multidisciplinary team of
            doctors, nurses, and support staff works hand-in-hand with
            intelligent tools — like our AI Care Guide — to help you find the
            right specialist, book appointments effortlessly, and track your
            care every step of the way.
          </p>
          <ul className="biography-highlights">
            {highlights.map((item, index) => (
              <li key={index}>
                <FaCircleCheck />
                {item}
              </li>
            ))}
          </ul>
          <p>
            From routine check-ups to specialized care across departments like
            Cardiology, Neurology, and Pediatrics, we combine modern medical
            technology with a human touch — because every patient deserves
            care that feels personal.
          </p>
          <p className="biography-tagline">Your Health, Our Priority.</p>
        </div>
      </div>
    </>
  );
};

export default Biography;
