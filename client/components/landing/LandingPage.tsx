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
import { ArchitectureDocsModal } from "./ArchitectureDocsModal";
import { LiveAnalyticsPreview } from "./LiveAnalyticsPreview";
import { InterviewReportPreview } from "./InterviewReportPreview";
import { BuiltFor } from "./BuiltFor";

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

      {/* 4. Real Data Preview */}
      <LiveAnalyticsPreview />
      
      {/* 5. The Tech Depth */}
      <Architecture />
      
      {/* 6. AI Report Preview */}
      <InterviewReportPreview />
      
      {/* 7. The Proof / Stats */}
      <StatsSection />
      <FeatureCards />
      
      {/* 8. Built For */}
      <BuiltFor />
      
      <TechStack />
      
      {/* 6. The Trust */}
      <Security />
      
      {/* 7. Footer */}
      <Footer />

      <ArchitectureDocsModal />
    </div>
  );
}
