// Creates, saves and resumes one setup through the server. The browser keeps two things for the length of the tab: the
// key that makes a repeated "create" harmless, and the id of the setup. Answers live on the server only.
import { answersFor, equipmentFor, metersFor, stepOf } from './answers.ts';
import type { Answers, Json, Screen, Step } from './answers.ts';

const KEY = 'energia-setup-key';
const DRAFT = 'energia-setup-draft';

export interface Reply { status: number; body: Json }
export type Call = (method: string, path: string, body?: Json, headers?: Record<string, string>) => Promise<Reply>;
export type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Candidate { building_id: string; draft_id: string | null }

export class SetupError extends Error {
  code: string;
  candidates: Candidate[];
  constructor(code: string, message: string, candidates: Candidate[] = []) {
    super(message);
    this.code = code;
    this.candidates = candidates;
  }
}

const MESSAGES: Record<string, string> = {
  UNAVAILABLE: 'Not saved: the server is not reachable. Your answers are still on this screen. Try again.',
  SIGNED_OUT: 'Not saved: you are not signed in. Open a new sign-in link.',
  FORBIDDEN: 'Not saved: your account cannot change this building.',
  POSSIBLE_DUPLICATE_BUILDING: 'A building with this name or address already exists.',
  STALE_REVISION: 'Not saved: this setup was changed in another window. Load the saved answers to continue.',
  NATURAL_KEY_CONFLICT: 'Not saved: this equipment or meter is already registered with other details.',
  IDEMPOTENCY_KEY_REUSED: 'Not saved: an earlier attempt used other details. Continue once more to send these.',
  DETAILS_REQUIRED: 'Enter a building name and select a time zone.',
  DETAILS_FIXED: 'The name and time zone cannot change after the building is created. Start a new building instead.'
};
const refusal = ({ status, body }: Reply): SetupError => {
  const code = status === 0 || status >= 500 ? 'UNAVAILABLE' : status === 401 ? 'SIGNED_OUT' : status === 403 || status === 404 ? 'FORBIDDEN' : body.code;
  return new SetupError(code, MESSAGES[code] || 'Not saved: the server did not accept these answers.', body.candidates);
};

const newKey = () => crypto.randomUUID();

export class Setup {
  buildingId = '';
  buildingName = '';
  gatewayBound = false;
  answers: Answers = {};
  private draftId = '';
  private revisions: Partial<Record<Step, number>> = {};
  /** An event without an answer yet. Sent again, it carries the same id and key, so the server applies it once. */
  private pending: Json | null = null;
  private call: Call;
  private storage: Storage;
  private portfolioId: string;

  constructor(call: Call, storage: Storage, portfolioId: string) {
    this.call = call;
    this.storage = storage;
    this.portfolioId = portfolioId;
  }

  private async send(method: string, path: string, body?: Json, headers?: Record<string, string>): Promise<Json> {
    const reply = await this.call(method, path, body, headers);
    if (reply.status !== 200) throw refusal(reply);
    return reply.body;
  }

  get savedDraft(): string | null { return this.storage.getItem(DRAFT); }

  /** Read a setup back from the server: its building, its answers and the revision of each step. */
  async load(draftId: string): Promise<void> {
    const session = await this.send('GET', `/onboarding/sessions/${encodeURIComponent(draftId)}`);
    const { steps } = await this.send('GET', `/onboarding/sessions/${encodeURIComponent(draftId)}/payloads`);
    const building = await this.send('GET', `/buildings/${session.building_id}`);
    this.adopt(session);
    this.buildingName = building.display_name;
    this.gatewayBound = building.gateway_bound;
    this.answers = Object.fromEntries(Object.entries(steps as Record<string, Json>).map(([step, s]) => [step, s.payload]));
    this.revisions = Object.fromEntries(Object.entries(steps as Record<string, Json>).map(([step, s]) => [step, s.revision]));
    this.pending = null;
  }

  private adopt(session: Json) {
    this.draftId = session.draft_id;
    this.buildingId = session.building_id;
    this.storage.setItem(DRAFT, session.draft_id);
  }

  forget() {
    this.storage.removeItem(KEY);
    this.storage.removeItem(DRAFT);
  }

  /** Save one screen. It resolves only when the server has stored everything the screen stands for. */
  async save(screen: Screen, data: Json, options: { distinct?: boolean } = {}): Promise<void> {
    const answers = answersFor(screen, data);
    if (screen === 'building') await this.createBuilding(answers, options.distinct === true);
    if (screen === 'devices') {
      for (const item of equipmentFor(answers.discoveredSystems)) {
        await this.send('PUT', `/buildings/${this.buildingId}/equipment/${item.legacy_onboarding_id}`, item);
      }
      await this.bindGateway();
    }
    if (screen === 'utility') {
      for (const meter of metersFor(answers)) await this.send('PUT', `/buildings/${this.buildingId}/meters/${meter.meter_ref}`, meter);
    }
    const step = stepOf(screen);
    await this.record(step, { ...this.answers[step], [screen]: answers });
  }

  private async createBuilding(answers: Json, distinct: boolean) {
    const name = (answers.buildingName || '').trim();
    if (!name || !answers.timezone) throw new SetupError('DETAILS_REQUIRED', MESSAGES.DETAILS_REQUIRED);
    if (this.draftId) {
      const saved = this.answers.building?.building;
      if (name !== this.buildingName || (saved && saved.timezone !== answers.timezone)) throw new SetupError('DETAILS_FIXED', MESSAGES.DETAILS_FIXED);
      return;
    }
    const address = (answers.address || '').trim();
    const area = Number(answers.squareFootage);
    const key = this.storage.getItem(KEY) || newKey();
    this.storage.setItem(KEY, key);
    const reply = await this.call('POST', '/onboarding/sessions', {
      portfolio_id: this.portfolioId,
      building: { display_name: name, timezone: answers.timezone, ...(address ? { address_label: address } : {}), ...(area > 0 ? { gross_floor_area_ft2: area } : {}) },
      ...(distinct ? { confirm_distinct: true } : {})
    }, { 'Idempotency-Key': key });
    if (reply.status !== 200) {
      if (reply.body.code === 'IDEMPOTENCY_KEY_REUSED') this.storage.removeItem(KEY);
      throw refusal(reply);
    }
    this.adopt(reply.body);
    this.buildingName = name;
    // The same create may have been answered before, for example just before a reload: continue from what is stored.
    if (reply.body.replayed) await this.load(reply.body.draft_id);
  }

  /** The preview offers synthetic gateways only. With none free, setup continues and the building has no data. */
  private async bindGateway() {
    const { gateways } = await this.send('GET', '/onboarding/gateways');
    const gateway = gateways.find((g: Json) => g.bound_building_id === this.buildingId) || gateways.find((g: Json) => g.bound_building_id === null);
    if (!gateway) return;
    await this.send('PUT', `/buildings/${this.buildingId}/gateway`, { gateway_account_id: gateway.gateway_account_id });
    if (!this.gatewayBound) await this.send('POST', `/buildings/${this.buildingId}/commissioning`, { state: 'bound' });
    this.gatewayBound = true;
    await this.record('gateway', { gateway_account_id: gateway.gateway_account_id });
  }

  private async record(step: Step, payload: Json) {
    const same = JSON.stringify(payload);
    if (same === JSON.stringify(this.answers[step])) return;
    if (this.pending?.step !== step || JSON.stringify(this.pending.payload) !== same) {
      this.pending = {
        event_id: `evt_${newKey().replace(/-/g, '')}`, draft_id: this.draftId, step, based_on: this.revisions[step] || 0,
        idempotency_key: newKey(), occurred_at: `${new Date().toISOString().slice(0, 19)}Z`, payload
      };
    }
    const result = await this.send('POST', `/onboarding/sessions/${this.draftId}/events`, this.pending);
    this.pending = null;
    this.answers = { ...this.answers, [step]: payload };
    this.revisions[step] = result.revision;
  }
}
