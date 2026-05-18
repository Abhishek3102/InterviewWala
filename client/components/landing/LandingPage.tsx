import React from "react";
import { BackgroundEffects } from "./BackgroundEffects";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { WhyItFails } from "./WhyItFails";
import { ThreatDetection } from "./ThreatDetection";
import { Architecture } from "./Architecture";
import { FeatureCards } from "./FeatureCards";
import { StatsSection } from "./StatsSection";
import { TechStack } from "./TechStack";
import { Security } from "./Security";
import { Footer } from "./Footer";

interface LandingPageProps {
  onStartInterview: () => void;
}

export function LandingPage({ onStartInterview }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#050816] text-slate-50 font-inter selection:bg-blue-500/30 relative">
      <BackgroundEffects />
      <Navbar onStartInterview={onStartInterview} />
      
      {/* 1. The Hero / Hook */}
      <HeroSection onStartInterview={onStartInterview} />
      
      {/* 2. The Problem */}
      <WhyItFails />
      
      {/* 3. The Threat (Live Intelligence) */}
      <ThreatDetection />
      
      {/* 4. The Tech Depth */}
      <Architecture />
      
      {/* 5. The Proof / Stats */}
      <StatsSection />
      <FeatureCards />
      <TechStack />
      
      {/* 6. The Trust */}
      <Security />
      
      {/* 7. Footer */}
      <Footer />
    </div>
  );
}
