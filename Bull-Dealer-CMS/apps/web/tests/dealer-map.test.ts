import test from "node:test";
import assert from "node:assert/strict";
import { locationPoint, placeKey, type StateShape } from "../src/components/DealerStateMap/positions";
const shape: StateShape = { state: "Bihar", paths: [], districts: [{ name: "Begusarai", point: [300, 300] }, { name: "Patna", point: [200, 200] }], bounds: [83, 24, 89, 28], cosine: 1, factor: 50, offset: [0, 0] };
const dealer = { id: 1, name: "Dealer", state: "Bihar", district: "Begusarai", address: "Address" };
test("every matching district receives its own pin; coordinate points take priority", () => {
  assert.deepEqual(locationPoint(dealer, shape), { point: [300, 300], approximate: true });
  assert.deepEqual(locationPoint({ ...dealer, id: 2, district: "Patna" }, shape), { point: [200, 200], approximate: true });
  assert.deepEqual(locationPoint({ ...dealer, latitude: 25, longitude: 85 }, shape), { point: [100, 150], approximate: false });
});
test("legacy district in address resolves; unknown locations are never placed arbitrarily", () => {
  assert.deepEqual(locationPoint({ ...dealer, district: "", address: "Road, Patna, Bihar 800011" }, shape), { point: [200, 200], approximate: true });
  assert.equal(locationPoint({ ...dealer, district: "Unknown" }, shape), null);
  assert.equal(locationPoint({ ...dealer, district: "Unknown", latitude: 10, longitude: 75 }, shape), null);
  assert.equal(placeKey("NCT of Delhi"), placeKey("Delhi"));
});
