import Navbar from "../../components/rolling-well/Navbar";
import Hero from "../../components/rolling-well/Hero";
import Ticker from "../../components/rolling-well/Ticker";
import About from "../../components/rolling-well/About";
import Registration from "../../components/rolling-well/Registration";
import Speakers from "../../components/rolling-well/Speakers";
import Organisers from "../../components/rolling-well/Organisers";
import Location from "../../components/rolling-well/Location";
import Contact from "../../components/rolling-well/Contact";
import Footer from "../../components/rolling-well/Footer";
import './rolling-well.css'
import Gallery from "../../components/rolling-well/Gallery";
export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Gallery />
      <Speakers />
      <Organisers />
      {/* <Location />
      <Contact />
      <Footer />
      */}
    </main>
  );
}
