import React, { useCallback, useEffect, useRef, useState } from 'react';
import OnboardingFlow from '../components/OnboardingFlow';
import { TIMEZONES, restore, stepOf } from './answers.ts';
import type { Json, Screen } from './answers.ts';
import { call } from './client.ts';
import { Setup, SetupError } from './draft.ts';
import ConnectedCompletion from './ConnectedCompletion';

type State = 'loading' | 'signed-out' | 'unavailable' | 'no-access' | 'ready';
const MESSAGES: Record<Exclude<State, 'ready'>, string> = {
  loading: 'Loading…',
  'signed-out': 'You are not signed in to the preview. Open a sign-in link to set up a building.',
  unavailable: 'The Energia API is not reachable. Start it, then reload this page.',
  'no-access': 'Your account cannot set up buildings.'
};

const barButton = 'px-3 py-1 rounded-md border border-white/20 bg-white/10 hover:bg-white/20 text-white';

/** The original flow, with every screen saved on the server before the next one opens. */
const ConnectedOnboarding: React.FC = () => {
  const [state, setState] = useState<State>('loading');
  const [flow, setFlow] = useState(0); // a new number mounts the flow again, from what is saved
  const [error, setError] = useState<SetupError | null>(null);
  const [saving, setSaving] = useState(false);
  const setup = useRef<Setup | null>(null);
  const busy = useRef(false);
  const waiting = useRef<{ screen: Screen; data: Json; advance: (data: Json) => void } | null>(null);

  useEffect(() => {
    let current = true;
    (async () => {
      const { status, body } = await call('GET', '/session');
      if (!current) return;
      if (status !== 200) return setState(status === 401 ? 'signed-out' : 'unavailable');
      if (!body.actions.includes('onboarding.write') || body.portfolios.length === 0) return setState('no-access');
      const next = new Setup(call, sessionStorage, body.portfolios[0].portfolio_id);
      if (next.savedDraft) {
        try {
          await next.load(next.savedDraft);
        } catch (e) {
          if (!current) return;
          if ((e as SetupError).code !== 'FORBIDDEN') return setState('unavailable');
          next.forget(); // the setup of another account that used this tab
        }
      }
      if (!current) return;
      setup.current = next;
      setState('ready');
    })();
    return () => { current = false; };
  }, []);

  const save = useCallback(async (screen: Screen, data: Json, advance: (data: Json) => void, options = {}) => {
    if (busy.current) return; // a second click while the first is being saved
    busy.current = true;
    const active = setup.current!;
    waiting.current = { screen, data, advance };
    setSaving(true);
    try {
      // Going back to the scan screen empties its list. The equipment stays registered, so the saved list stands.
      const saved = restore(active.answers).devices;
      // A form screen hands over only the fields changed since it opened; the rest is what was saved.
      const kept = screen === 'devices' && data.discoveredSystems.length === 0 && saved.length > 0
        ? { discoveredSystems: saved, detectedBoilers: saved.filter((d: Json) => d.type === 'Boiler') }
        : ['building', 'schematics', 'training'].includes(screen) ? { ...active.answers[stepOf(screen)]?.[screen], ...data } : data;
      await active.save(screen, kept, options);
      setError(null);
      advance(kept);
    } catch (e) {
      setError(e instanceof SetupError ? e : new SetupError('UNEXPECTED', 'Not saved: something went wrong on this page.'));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, []);

  const resume = async (draftId: string) => {
    try {
      await setup.current!.load(draftId);
      setError(null);
      setFlow((n) => n + 1);
    } catch (e) {
      setError(e as SetupError);
    }
  };
  const startNew = () => {
    setup.current!.forget();
    window.location.reload();
  };

  if (state !== 'ready') {
    return <div className="min-h-screen bg-black flex items-center justify-center p-8 text-white/70 font-light" role="status" data-testid="setup-message">{MESSAGES[state]}</div>;
  }
  const active = setup.current!;
  const candidate = error?.candidates.find((c) => c.draft_id);
  return (
    <>
      <OnboardingFlow
        key={flow}
        connected={{
          timezones: TIMEZONES,
          resume: active.buildingId ? restore(active.answers) : null,
          save,
          completion: <ConnectedCompletion setup={active} onStartNew={startNew} />
        }}
      />
      {saving && <div className="fixed inset-0 z-[60] cursor-wait" data-testid="saving" />}
      <div className="sticky bottom-0 z-[70] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2 bg-black/90 border-t border-white/10 text-xs text-white/70" data-testid="setup-bar">
        {error ? (
          <div role="alert" className="flex flex-wrap items-center justify-center gap-3 text-amber-300">
            <span>{error.message}</span>
            {error.code === 'POSSIBLE_DUPLICATE_BUILDING' && candidate && (
              <button className={barButton} onClick={() => resume(candidate.draft_id!)}>Continue its setup</button>
            )}
            {error.code === 'POSSIBLE_DUPLICATE_BUILDING' && (
              <button className={barButton} onClick={() => { const w = waiting.current!; save(w.screen, w.data, w.advance, { distinct: true }); }}>This is another building</button>
            )}
            {error.code === 'STALE_REVISION' && <button className={barButton} onClick={() => resume(active.savedDraft!)}>Load the saved answers</button>}
            {error.code === 'DETAILS_FIXED' && <button className={barButton} onClick={startNew}>Start a new building</button>}
          </div>
        ) : (
          <>
            <span className="text-sky-300">Synthetic preview</span>
            <span>Use made-up details. The device scan is simulated.</span>
            {active.buildingId && <span data-testid="setup-building">{saving ? 'Saving…' : `Saved: ${active.buildingName}`}</span>}
          </>
        )}
      </div>
    </>
  );
};

export default ConnectedOnboarding;
