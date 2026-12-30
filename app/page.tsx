import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import FeaturedStack from "@/components/sections/FeaturedStack";
import Hero from "@/components/sections/Hero";
import HorizontalGallery from "@/components/sections/HorizontalGallery";
import Intro from "@/components/sections/Intro";
import ProjectDirectory from "@/components/sections/ProjectDirectory";
import RealEstate from "@/components/sections/RealEstate";
import Reviews from "@/components/sections/Reviews";
import Services from "@/components/sections/Services";
import TechStack from "@/components/sections/TechStack";
import { getDirectoryProjects, getFeaturedProjects, getGalleryProjects } from "@/lib/projects";

export default function HomePage() {
  const featured = getFeaturedProjects();

  return (
    <>
      <Hero />
      <Intro />
      <div id="work" className="relative">
        <FeaturedStack projects={featured} />
        <HorizontalGallery projects={getGalleryProjects()} />
        <RealEstate />
        <ProjectDirectory projects={getDirectoryProjects()} />
      </div>
      <About />
      <Services />
      <Reviews />
      <TechStack />
      <Contact />
    </>
  );
}
