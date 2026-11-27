/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DigitalJourney } from './components/DigitalJourney';
import { AdvantagesBento } from './components/AdvantagesBento';
import { LeadSimulator } from './components/LeadSimulator';
import { ProofAndFaq } from './components/ProofAndFaq';
import { Footer } from './components/Footer';

export default function App() {
  const [contextNote, setContextNote] = useState<string>('');

  const scrollToSimulator = () => {
    const el = document.getElementById('simulador');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartGuidedSimulation = (note: string) => {
    setContextNote(note);
    scrollToSimulator();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950">
      <Navbar onNavigateToSimulator={scrollToSimulator} />

      <main className="flex-1">
        <HeroSection onStartSimulation={scrollToSimulator} />
        <DigitalJourney onStartGuidedSimulation={handleStartGuidedSimulation} />
        <AdvantagesBento onConsultAdvantage={handleStartGuidedSimulation} />
        <LeadSimulator contextNote={contextNote} />
        <ProofAndFaq />
      </main>

      <Footer />
    </div>
  );
}
