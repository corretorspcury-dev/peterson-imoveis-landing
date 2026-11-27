/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AdvantagesBento } from './components/AdvantagesBento';
import { PurchaseFacilities } from './components/PurchaseFacilities';
import { FeaturedProperties } from './components/FeaturedProperties';
import { LeadSimulator } from './components/LeadSimulator';
import { ProofAndFaq } from './components/ProofAndFaq';
import { Footer } from './components/Footer';
import type { PropertyHighlight } from './data/properties';

export default function App() {
  const [selectedProperty, setSelectedProperty] =
    useState<PropertyHighlight | null>(null);
  const [contextNote, setContextNote] = useState<string>('');

  const scrollToSimulator = () => {
    const el = document.getElementById('simulador');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConsultAdvantage = (note: string) => {
    setContextNote(note);
    scrollToSimulator();
  };

  const handleSelectFacility = (facilityTitle: string) => {
    setContextNote(`Simulação com foco em ${facilityTitle}`);
    scrollToSimulator();
  };

  const handleSelectProperty = (property: PropertyHighlight) => {
    setSelectedProperty(property);
    setContextNote(`Solicitação de tabela e plantas: ${property.name}`);
    scrollToSimulator();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950">
      <Navbar onNavigateToSimulator={scrollToSimulator} />

      <main className="flex-1">
        <HeroSection onStartSimulation={scrollToSimulator} />
        <AdvantagesBento onConsultAdvantage={handleConsultAdvantage} />
        <PurchaseFacilities onSelectFacilityForSimulation={handleSelectFacility} />
        <FeaturedProperties onSelectProperty={handleSelectProperty} />
        <LeadSimulator
          selectedProperty={selectedProperty}
          contextNote={contextNote}
        />
        <ProofAndFaq />
      </main>

      <Footer />
    </div>
  );
}
