import React, { useState } from 'react';
import OnboardingFlow from './components/OnboardingFlow';
import ConnectedOnboarding from './connected/ConnectedOnboarding';
import { connectedEnabled } from './connected/client.ts';

function App() {
  return (
    <div className="min-h-screen bg-black">
      {connectedEnabled ? <ConnectedOnboarding /> : <OnboardingFlow />}
    </div>
  );
}

export default App;