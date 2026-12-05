import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import FeaturedStack from "@/components/sections/FeaturedStack";
import Hero from "@/components/sections/Hero";
import HorizontalGallery from "@/components/sections/HorizontalGallery";
import Intro from "@/components/sections/Intro";
import ProjectDirectory from "@/components/sections/ProjectDirectory";
import Services from "@/components/sections/Services";
import TechStack from "@/components/sections/TechStack";
import { getDirectoryProjects, getFeaturedProjects, getProjects } from "@/lib/projects";

export default function HomePage() {
  const all = getProjects();
  const featured = getFeaturedProjects();

  return (
    <>
      <Hero />
      <Intro />
      <div id="work" className="relative">
        <FeaturedStack projects={featured} />
        <HorizontalGallery projects={all} />
        <ProjectDirectory projects={getDirectoryProjects()} />
      </div>
      <About />
      <Services />
      <TechStack />
      <Contact />
    </>
  );
}
