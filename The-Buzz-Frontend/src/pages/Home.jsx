import { useState } from "react";
import Navbar from "../Components/Navigation/Navbar.jsx";
import AudioPlayer from "../Components/AudioPlayer.jsx";

function Home() {

  return (
    <>
        <Navbar/>
      <section id="home" className="hero">
        <h1>Welcome to The Buzz!</h1>
        <p>St. Bonaventure University's Radio Station</p>
        <span>YOUR MUSIC. YOUR STATION.</span>
      </section>

      <section id="schedule" className="content-section">
        <h2>Upcoming Shows</h2>
        <p>Check out our radio schedule!</p>
      </section>
    </>
  );
}

export default Home;