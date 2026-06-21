import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { ProblemSolution } from "@/components/landing/ProblemSolution";
import { LearningPaths } from "@/components/landing/LearningPaths";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Features } from "@/components/landing/Features";
import { Testimonials } from "@/components/landing/Testimonials";
import { CTA } from "@/components/landing/CTA";
import { Footer } from "@/components/landing/Footer";
import { DepthBackground } from "@/components/ui/DepthBackground";

export default function Home() {
  return (
    <>
      <DepthBackground />
      <Header />
      <Hero />
      <ProblemSolution />
      <LearningPaths />
      <HowItWorks />
      <Features />
      <Testimonials />
      <CTA />
      <Footer />
    </>
  );
}
