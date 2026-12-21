import { Faq } from '../components/sections/Faq';
import { Hero } from '../components/sections/Hero';
import { HowItWorks } from '../components/sections/HowitWorks';
import { Reviews } from '../components/sections/Reviews';
import { Services } from '../components/sections/Services';
import { Works } from '../components/sections/Works';

export function Home() {
  return (
    <>
      <Hero />
      <Services />
      <HowItWorks />
      <Works />
      <Reviews />
      <Faq />
    </>
  );
}
