import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { RetroGrid } from '../components/RetroGrid';
import { dashboardUrl } from './client.ts';
import type { Setup } from './draft.ts';

/** The end of a saved setup, in the look of the original last screen. It states what exists and what does not. */
const ConnectedCompletion: React.FC<{ setup: Setup; onStartNew: () => void }> = ({ setup, onStartNew }) => {
  const cards = [
    ['Building', 'Registered', `${setup.buildingName}, a synthetic test building`],
    ['Data', setup.gatewayBound ? 'Synthetic gateway bound' : 'No gateway bound', setup.gatewayBound ? 'It can receive replayed fixture data only.' : 'No synthetic gateway was free, so there is no data.'],
    ['Commissioning', 'Not commissioned', 'No model was trained and nothing is controlled.']
  ];
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-8 relative overflow-hidden dark" data-testid="setup-complete" data-building={setup.buildingId}>
      <RetroGrid />
      <div className="relative z-10 text-center max-w-4xl mx-auto">
        <div className="w-24 h-24 mx-auto mb-8 bg-white/10 border border-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
          <Check className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-light text-white mb-4">Setup Saved</h1>
        <div className="w-32 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto mb-12"></div>
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {cards.map(([title, status, detail]) => (
            <div key={title} className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <h2 className="text-lg font-medium text-white mb-2">{title}</h2>
              <p className="text-white/80 text-sm mb-2">{status}</p>
              <p className="text-white/60 text-sm font-light">{detail}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          <a href={dashboardUrl(setup.buildingId)} className="flex items-center space-x-2 px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white font-medium transition-all duration-300">
            <span>Open in Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <button onClick={onStartNew} className="px-8 py-4 bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 rounded-xl text-white/80 font-light transition-all duration-300">Set up another building</button>
        </div>
      </div>
    </div>
  );
};

export default ConnectedCompletion;
