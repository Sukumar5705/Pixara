import React from "react";
import PublicHeader from "../../components/home/PublicHeader";
import HomeHero from "../../components/home/HomeHero";
import FeaturesSection from "../../components/home/FeaturesSection";
import FaqSection from "../../components/home/FaqSection";
import SiteFooter from "../../components/home/SiteFooter";
import WorkflowSection from "../../components/workflow/WorkflowSection";

/** Public landing page at "/" for signed-out visitors. */
const HomePage: React.FC = () => (
  <div className="min-h-screen bg-canvas">
    <PublicHeader />
    <main>
      <HomeHero />
      <FeaturesSection />
      <WorkflowSection id="workflow" eyebrow="How Pixara works" />
      <FaqSection />
    </main>
    <SiteFooter />
  </div>
);

export default HomePage;