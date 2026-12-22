// The rules of the connected setup, without a browser. Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answersFor, equipmentFor, last4, metersFor, nextScreen, restore, SCREENS } from '../src/connected/answers.ts';
import { Setup } from '../src/connected/draft.ts';

const BUILDING = { buildingName: 'Synthetic Test', timezone: 'America/New_York', address: '9 Example Way', squareFootage: '12000' };
const DEVICES = { discoveredSystems: [
  { id: 'AHU-001', name: 'Air Handler Unit 1', type: 'AHU', location: 'Roof', status: 'Online', dataPoints: [{ name: 'Supply', value: '72.5°F' }] },
  { id: 'BOILER-001', name: 'Hot Water Boiler 1', type: 'Boiler', location: 'B1', status: 'Online', dataPoints: [] }
], detectedBoilers: [] };
const BILLS = { uploadMethod: 'manual', selectedUtilities: ['electricity'], dataRange: 12, utilityFiles: null, manualData: {
  electricity: { provider: 'Example Power', accountNumber: '1234-5678-90', avgMonthlyUsage: '100', avgMonthlyCost: '20' },
  gas: { provider: 'Old', accountNumber: '9999999999', avgMonthlyUsage: '', avgMonthlyCost: '' }
} };

function storage() {
  const items = new Map();
  return { items, getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v), removeItem: (k) => items.delete(k) };
}

/** A server that remembers creates by key and events by id, and can lose an answer after applying the request. */
function server() {
  const s = { log: [], drafts: new Map(), events: new Map(), revisions: {}, payloads: {}, lose: null, gateways: [{ gateway_account_id: 'acct_free', bound_building_id: null }] };
  const session = (replayed) => ({ draft_id: 'drf_1', building_id: 'site_1', replayed, status: 'in_progress', steps: {} });
  s.call = async (method, path, body, headers = {}) => {
    s.log.push({ method, path, body, headers });
    const ok = (reply) => (s.lose?.(method, path) ? (s.lose = null, { status: 0, body: {} }) : { status: 200, body: reply });
    if (method === 'POST' && path === '/onboarding/sessions') {
      const replayed = s.drafts.has(headers['Idempotency-Key']);
      s.drafts.set(headers['Idempotency-Key'], body);
      return ok(session(replayed));
    }
    if (path.endsWith('/events')) {
      if (s.events.has(body.event_id)) return ok({ ...s.events.get(body.event_id), replayed: true });
      if (body.based_on !== (s.revisions[body.step] || 0)) return { status: 409, body: { error: 'conflict', code: 'STALE_REVISION' } };
      s.revisions[body.step] = body.based_on + 1;
      s.payloads[body.step] = { revision: s.revisions[body.step], payload: body.payload };
      s.events.set(body.event_id, { revision: s.revisions[body.step], replayed: false });
      return ok(s.events.get(body.event_id));
    }
    if (path.endsWith('/payloads')) return ok({ draft_id: 'drf_1', steps: s.payloads });
    if (path === '/onboarding/sessions/drf_1') return ok(session(false));
    if (path === '/onboarding/gateways') return ok({ gateways: s.gateways });
    if (path === '/buildings/site_1') return ok({ display_name: 'Synthetic Test', gateway_bound: true });
    return ok({ replayed: false });
  };
  return s;
}

test('no account number, file or simulated reading leaves a screen', () => {
  const bills = answersFor('utility', BILLS);
  assert.equal(bills.manualData.electricity.accountLast4, '7890');
  assert.equal(bills.manualData.gas, undefined);
  const sent = JSON.stringify([bills, answersFor('devices', DEVICES), answersFor('occupancy', { occupancyType: 'standard', occupancyFile: new Blob(['x']) }),
    answersFor('schematics', { floorPlans: [new Blob(['x'])], buildingHeight: '4' }), answersFor('historical', { trainingDays: 90, extractedDataStats: { points: 5 } })]);
  for (const word of ['1234', '5678', 'accountNumber', 'occupancyFile', 'floorPlans', '72.5', 'extractedDataStats']) assert.ok(!sent.includes(word), word);
});

test('a short account entry is not sent at all', () => {
  assert.deepEqual([last4('1234'), last4('12-34'), last4('12345'), last4(''), last4(undefined)], [null, null, '2345', null, null]);
});

test('equipment and meters fit what the server registers', () => {
  const equipment = equipmentFor(DEVICES.discoveredSystems);
  assert.deepEqual(equipment.map((e) => [e.legacy_onboarding_id, e.equipment_type]), [['AHU-001', 'ahu'], ['BLR-001', 'boiler']]);
  for (const e of equipment) {
    assert.match(e.legacy_onboarding_id, /^[A-Z]{2,5}-[0-9]{3}$/);
    assert.match(e.display_name, /\(simulated scan\)$/);
  }
  assert.deepEqual(metersFor(answersFor('utility', BILLS)), [
    { meter_ref: 'ELEC-MAIN', meter_kind: 'utility_revenue', commodity: 'electricity', unit: 'kWh', utility_account_last4: '7890' }]);
});

test('setup resumes at the first screen without an answer, for every screen', () => {
  const answers = {};
  const all = { discoveredSystems: ['AHU', 'Chiller', 'Boiler'].map((type) => ({ id: type, name: type, type })) };
  for (const [screen, step] of SCREENS) {
    assert.equal(nextScreen(answers), screen);
    answers[step] = { ...answers[step], [screen]: screen === 'devices' ? all : { done: true } };
  }
  assert.equal(nextScreen(answers), 'complete');
  assert.equal(nextScreen({ building: { building: {} }, systems: { devices: { discoveredSystems: [] } } }), 'schematics');
  assert.equal(restore({ building: { building: BUILDING } }).formData.buildingName, 'Synthetic Test');
});

test('creating needs a name and a time zone, and is refused before any request', async () => {
  const api = server();
  const setup = new Setup(api.call, storage(), 'prt_1');
  await assert.rejects(setup.save('building', { buildingName: ' ', timezone: 'America/New_York' }), { code: 'DETAILS_REQUIRED' });
  await assert.rejects(setup.save('building', { buildingName: 'X' }), { code: 'DETAILS_REQUIRED' });
  assert.equal(api.log.length, 0);
});

test('a create whose answer was lost is repeated with the same key, also after a reload', async () => {
  const api = server();
  const store = storage();
  api.lose = () => true;
  await assert.rejects(new Setup(api.call, store, 'prt_1').save('building', BUILDING), { code: 'UNAVAILABLE' });
  const setup = new Setup(api.call, store, 'prt_1');
  await setup.save('building', BUILDING);
  assert.equal(api.drafts.size, 1);
  assert.equal(setup.buildingId, 'site_1');
  assert.equal(api.revisions.building, 1);
});

test('an event whose answer was lost is repeated with the same id and applied once', async () => {
  const api = server();
  const setup = new Setup(api.call, storage(), 'prt_1');
  await setup.save('building', BUILDING);
  api.lose = (_, path) => path.endsWith('/events');
  await assert.rejects(setup.save('schematics', { buildingHeight: '4' }), { code: 'UNAVAILABLE' });
  await setup.save('schematics', { buildingHeight: '4' });
  const [first, second] = api.log.filter((r) => r.path.endsWith('/events')).slice(-2).map((r) => r.body);
  assert.deepEqual(first, second);
  assert.equal(api.revisions.building, 2);
  assert.deepEqual(Object.keys(api.payloads.building.payload), ['building', 'schematics']);
});

test('saving the same answers again sends no event', async () => {
  const api = server();
  const setup = new Setup(api.call, storage(), 'prt_1');
  await setup.save('building', BUILDING);
  await setup.save('building', BUILDING);
  assert.equal(api.log.filter((r) => r.path.endsWith('/events')).length, 1);
  assert.equal(api.drafts.size, 1);
});

test('the name and time zone are fixed after creation', async () => {
  const api = server();
  const setup = new Setup(api.call, storage(), 'prt_1');
  await setup.save('building', BUILDING);
  await assert.rejects(setup.save('building', { ...BUILDING, buildingName: 'Other' }), { code: 'DETAILS_FIXED' });
  await assert.rejects(setup.save('building', { ...BUILDING, timezone: 'America/Chicago' }), { code: 'DETAILS_FIXED' });
});

test('a change made in another window is not overwritten', async () => {
  const api = server();
  const store = storage();
  const setup = new Setup(api.call, store, 'prt_1');
  await setup.save('building', BUILDING);
  const other = new Setup(api.call, store, 'prt_1');
  await other.load('drf_1');
  await other.save('schematics', { buildingHeight: '4' });
  await assert.rejects(setup.save('schematics', { buildingHeight: '9' }), { code: 'STALE_REVISION' });
  await setup.load('drf_1');
  assert.equal(setup.answers.building.schematics.buildingHeight, '4');
});

test('without a free gateway the setup goes on and says so', async () => {
  const api = server();
  api.gateways = [{ gateway_account_id: 'acct_other', bound_building_id: 'site_other' }];
  const setup = new Setup(api.call, storage(), 'prt_1');
  await setup.save('building', BUILDING);
  await setup.save('devices', DEVICES);
  assert.equal(setup.gatewayBound, false);
  assert.ok(!api.log.some((r) => /\/(gateway|commissioning)$/.test(r.path)));
  assert.equal(nextScreen(setup.answers), 'airhandler');
});

test('the browser keeps only the create key and the setup id', async () => {
  const api = server();
  const store = storage();
  const setup = new Setup(api.call, store, 'prt_1');
  await setup.save('building', BUILDING);
  await setup.save('utility', BILLS);
  assert.deepEqual([...store.items.keys()].sort(), ['energia-setup-draft', 'energia-setup-key']);
  assert.ok(![...store.items.values()].join().match(/Synthetic|7890|Example/));
  setup.forget();
  assert.equal(store.items.size, 0);
});
