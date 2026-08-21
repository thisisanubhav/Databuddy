import { describe, expect, it } from "bun:test";
import { featureRegionKeys, regionLookupKey } from "./geo";

describe("regionLookupKey", () => {
	it("normalizes case and whitespace so name lookups are stable", () => {
		expect(regionLookupKey("us", " California ")).toBe(
			regionLookupKey("US", "california")
		);
	});

	it("strips diacritics, which differ between MaxMind and the GeoJSON", () => {
		expect(regionLookupKey("AF", "Badakhshān")).toBe(
			regionLookupKey("AF", "Badakhshan")
		);
	});

	it("keeps same-named regions in different countries apart", () => {
		// 62 subdivision names in the GeoJSON are shared across countries,
		// e.g. "Saint George" exists in AG, BB, DM, GD and VC.
		expect(regionLookupKey("AG", "Saint George")).not.toBe(
			regionLookupKey("BB", "Saint George")
		);
	});

	it("keys on the ISO code when the row already carries one", () => {
		expect(regionLookupKey("US", "US-CA")).toBe("iso:US-CA");
	});
});

describe("featureRegionKeys", () => {
	it("offers the ISO key before the name key", () => {
		expect(featureRegionKeys("US-CA", "California")).toEqual([
			"iso:US-CA",
			regionLookupKey("US", "California"),
		]);
	});

	it("matches an ISO-coded row regardless of the feature's local name", () => {
		// The GeoJSON stores "Bayern"; MaxMind reports "Bavaria". Only the
		// ISO key can bridge that, which is why it is tried first.
		const keys = featureRegionKeys("DE-BY", "Bayern");
		expect(keys).toContain(regionLookupKey("DE", "DE-BY"));
		expect(keys).not.toContain(regionLookupKey("DE", "Bavaria"));
	});

	it("returns no keys for features with no ISO code", () => {
		// ~40 features in the subdivisions GeoJSON carry an empty iso_3166_2
		// (disputed or unincorporated territories); they must not collapse
		// into a shared key.
		expect(featureRegionKeys("", "Northeast Greenland National Park")).toEqual(
			[]
		);
		expect(featureRegionKeys(undefined, "California")).toEqual([]);
	});

	it("still produces a name key when the ISO value is only a country", () => {
		expect(featureRegionKeys("US", "California")).toEqual([
			regionLookupKey("US", "California"),
		]);
	});
});
