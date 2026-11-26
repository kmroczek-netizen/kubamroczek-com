import { Hero } from "@/components/Hero";
import { Builds } from "@/components/Builds";
import { About } from "@/components/About";
import { Resume } from "@/components/Resume";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <Builds />
      <About />
      <Resume />
      <Contact />
    </>
  );
}
