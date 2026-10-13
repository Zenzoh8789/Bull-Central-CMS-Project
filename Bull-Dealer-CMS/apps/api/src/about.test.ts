import test from "node:test";
import assert from "node:assert/strict";
import defaults from "@bull/content";
import { registry, resolveContent, validateSection } from "./cms/content";
import { dealerNetwork } from "./site/dealer-network";
import { CmsService } from "./cms/cms.service";

test("legacy About content upgrades without replacing dealer introduction", () => {
  const old = { enabled: true, heading: "Local dealer", text: "Original text", image: "", alt: "", buttonLabel: "", buttonUrl: "" };
  const saved: any = validateSection("about", old);
  assert.equal(saved.heading, old.heading);
  assert.equal(saved.text, old.text);
  assert.equal(saved.journey.enabled, false);
  assert.deepEqual(saved.reviews.items, []);
  assert.equal(resolveContent([{ section_key: "about", layer: "DEALER", document: old }]).content.about.network.enabled, true);
  const template: any = registry().find(s => s.key === "about")?.template;
  assert.equal(typeof template.journey.stats[0].value, "string");
  assert.equal(typeof template.reviews.items[0].rating, "number");
});

test("About review validation accepts actual entries and rejects invalid ratings and unknown fields", () => {
  const doc = structuredClone(defaults.about);
  doc.journey.stats = [{ value: "2016", label: "Established" }];
  doc.reviews.rating = 4.3;
  doc.reviews.items = [{ name: "Customer", date: "2026-10-09", rating: 4, text: "Helpful support" }];
  assert.equal((validateSection("about", doc) as any).reviews.rating, 4.3);
  for (const rating of [0, 6, 4.5]) assert.throws(() => validateSection("about", { ...doc, reviews: { ...doc.reviews, items: [{ ...doc.reviews.items[0], rating }] } }));
  assert.throws(() => validateSection("about", { ...doc, reviews: { ...doc.reviews, rating: 6 } }));
  assert.throws(() => validateSection("about", { ...doc, reviews: { ...doc.reviews, items: [{ ...doc.reviews.items[0], surprise: true }] } }));
  assert.throws(() => validateSection("about", { ...doc, reviews: { ...doc.reviews, reviewUrl: "javascript:alert(1)" } }));
});

test("BULL India common content ignores dealer overrides and rejects dealer drafts", async () => {
  const common = { ...defaults.aboutBullIndia, heading: "Published common content" };
  const result = resolveContent([{ section_key: "aboutBullIndia", layer: "COMMON", document: common }, { section_key: "aboutBullIndia", layer: "OVERRIDE", document: { ...common, heading: "Wrong override" } }]);
  assert.equal(result.content.aboutBullIndia.heading, common.heading);
  const service: any = Object.create(CmsService.prototype);
  await assert.rejects(service.saveDraft({ id: 1, role: "SUPER_ADMIN" }, { layer: "DEALER", ownerId: 1, section: "aboutBullIndia", document: common, expectedRevision: 0 }), /Common selection/);
});

test("dealer network includes active same-state dealers across districts, current first and public fields only", () => {
  const current = { id: 2, state: "Bihar" };
  const dealers = [
    { id: 1, name: "Branch A", state: " bihar ", district: "Patna", active: 1, address: "A", privateNote: "secret" },
    { id: 2, name: "Current branch", state: "Bihar", district: "Begusarai", active: 1, address: "B" },
    { id: 3, name: "Other state", state: "Tamil Nadu", active: 1 },
    { id: 4, name: "Inactive", state: "Bihar", active: 0 },
  ];
  const rows = [{ dealer_id: 1, layer: "OVERRIDE", section_key: "dealerContact", document: { ...defaults.dealerContact, phone: "123456", address: "Published" } }, { dealer_id: 1, layer: "COMMON", section_key: "dealerContact", document: { ...defaults.dealerContact, phone: "Wrong" } }];
  const result = dealerNetwork(current, dealers, rows);
  assert.deepEqual(result.map(d => d.id), [2, 1]);
  assert.equal(result[1].phone, "123456");
  assert.equal(result[1].address, "Published");
  assert.equal("privateNote" in result[1], false);
  assert.equal("active" in result[1], false);
  assert.equal(result[0].phone, "");
});

test("dealer network honours unpublished/disabled contacts and missing state", () => {
  const current = { id: 1, state: "", location: "" };
  const dealers = [{ ...current, name: "Current", active: 1, address: "Private address" }, { id: 2, name: "Unknown state", active: 1 }];
  const rows = [{ dealer_id: 1, layer: "DEALER", section_key: "dealerContact", document: { ...defaults.dealerContact, enabled: false, phone: "123456" } }];
  const result = dealerNetwork(current, dealers, rows);
  assert.equal(result.length, 1);
  assert.equal(result[0].phone, "");
  assert.equal(result[0].address, "");
});

test("map coordinates upgrade legacy locations and validate paired coordinate bounds", () => {
  const doc = structuredClone(defaults.locations);
  doc.items = [doc.items[0]];
  delete doc.items[0].latitude; delete doc.items[0].longitude;
  const legacy: any = validateSection("locations", doc);
  assert.equal(legacy.items[0].latitude, 0);
  assert.equal(legacy.items[0].longitude, 0);
  legacy.items[0].latitude = 25.4185; legacy.items[0].longitude = 86.1339;
  assert.equal((validateSection("locations", legacy) as any).items[0].longitude, 86.1339);
  assert.throws(() => validateSection("locations", { ...legacy, items: [{ ...legacy.items[0], latitude: 91 }] }));
  assert.throws(() => validateSection("locations", { ...legacy, items: [{ ...legacy.items[0], longitude: 181 }] }));
  assert.throws(() => validateSection("locations", { ...legacy, items: [{ ...legacy.items[0], longitude: 0 }] }));
  const resolved = resolveContent([{ layer: "DEALER", section_key: "locations", document: doc }]);
  assert.equal(resolved.content.locations.items[0].latitude, 0);
  const result = dealerNetwork({ id: 1, state: "Bihar" }, [{ id: 1, name: "Dealer", state: "Bihar", active: 1 }], [{ dealer_id: 1, layer: "DEALER", section_key: "locations", document: legacy }]);
  assert.equal(result[0].latitude, 25.4185);
  assert.equal(result[0].longitude, 86.1339);
});

test("one dealer exposes all published enabled branches with independent identifiers", () => {
  const dealer = { id: 1, name: "Tara", state: "Bihar", district: "Patna", active: 1 };
  const branch = { ...defaults.locations.items[0], name: "Tara", state: "Bihar" };
  const locations = { enabled: true, items: [
    { ...branch, title: "Registered office", district: "Patna", address: "Patna address" },
    { ...branch, title: "Head office", district: "Begusarai", address: "Begusarai address" },
    { ...branch, title: "Zonal office", district: "Purnia", address: "Purnia address" },
    { ...branch, enabled: false, title: "Hidden" }
  ] };
  const rows = [{ dealer_id: 1, layer: "DEALER", section_key: "locations", document: locations }];
  const result = dealerNetwork(dealer, [dealer], rows);
  assert.equal(result.length, 3);
  assert.equal(new Set(result.map(item => item.id)).size, 3);
  assert.deepEqual(result.map(item => item.dealerId), [1, 1, 1]);
  assert.deepEqual(result.map(item => item.district), ["Patna", "Begusarai", "Purnia"]);
  assert.equal(result[1].branchName, "Head office");
  assert.equal(dealerNetwork(dealer, [dealer], [{ ...rows[0], document: { ...locations, enabled: false } }]).length, 0);
  assert.equal(dealerNetwork(dealer, [dealer], [{ ...rows[0], document: { ...locations, items: [] } }]).length, 0);
  assert.equal(dealerNetwork(dealer, [dealer], [{ ...rows[0], layer: "DRAFT" }]).length, 1);
});

test("About editorial settings upgrade legacy data and save configurable labels and images", () => {
  const old: any = structuredClone(defaults.about);
  delete old.design;
  const upgraded: any = validateSection("about", old);
  assert.equal(upgraded.design.homeButtonLabel, "Explore");
  upgraded.design.heroHeading = "Built for your next job";
  upgraded.design.heroImage = "/uploads/banner.webp";
  upgraded.design.storyImage = "/uploads/story.webp";
  upgraded.design.homeButtonUrl = "https://www.google.com/search?q=Tara";
  const saved: any = validateSection("about", upgraded);
  assert.equal(saved.design.heroHeading, "Built for your next job");
  assert.equal(saved.design.storyImage, "/uploads/story.webp");
  assert.throws(() => validateSection("about", { ...saved, design: { ...saved.design, homeButtonUrl: "javascript:alert(1)" } }));
});
