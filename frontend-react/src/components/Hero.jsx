import { useState } from 'react';

const HEALTH_TIPS = [
  'Stay well-hydrated throughout the day and pair balanced meals with regular physical movement.',
  'Aim for 7–8 hours of consistent sleep to support immune recovery, focus, and stress balance.',
  'Take short screen breaks every 45–60 minutes to rest your eyes and reset your posture.',
  'Include fiber-rich whole foods, lentils, fruits, and nuts to support steady daily energy.',
  'Practice slow, mindful breathing or light stretching for a few minutes to ease mental fatigue.',
  'Schedule routine preventive checkups rather than waiting for symptoms to become urgent.'
];

function Hero() {
  const [tipIndex, setTipIndex] = useState(0);

  function handleNextTip() {
    setTipIndex((prev) => (prev + 1) % HEALTH_TIPS.length);
  }

  return (
    <>
      <section id="hero" className="hero">
        <div className="hero-content">
          <h1>Your Health, Our Top Priority</h1>
          <p>
            Streamlined healthcare scheduling and top-tier medical consultation at your fingertips.
          </p>
          <a href="#booking" className="btn">Book an Appointment</a>
          <div className="health-tip">
            <span>Daily Health Tip: &ldquo;{HEALTH_TIPS[tipIndex]}&rdquo;</span>
            <button
              type="button"
              className="tip-next-btn"
              onClick={handleNextTip}
            >
              Next Tip
            </button>
          </div>
        </div>
      </section>

      <section id="features" className="features">
        <h2>Our Core Services</h2>
        <div className="grid-container">
          <article className="card">
            <h3>Specialist Consultation</h3>
            <p>Access qualified doctors across Cardiology, Neurology, Pediatrics, and more.</p>
          </article>
          <article className="card">
            <h3>Instant Slot Booking</h3>
            <p>Select your preferred time slot and confirm appointments seamlessly.</p>
          </article>
          <article className="card">
            <h3>24/7 Emergency Care</h3>
            <p>Round-the-clock medical assistance and emergency response support.</p>
          </article>
        </div>
      </section>
    </>
  );
}

export default Hero;
