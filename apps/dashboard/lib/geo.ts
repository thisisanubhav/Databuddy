import { useQuery } from "@tanstack/react-query";

const countriesGeoUrl = "https://cdn.databuddy.cc/geojson/countries.geojson";
const subdivisionsGeoUrl = "https://cdn.databuddy.cc/geojson/subdivisions.json";

export interface Subdivisions {
	features: Array<{
		type: string;
		properties: {
			name: string;
			iso_3166_2: string;
			admin: string;
			border: number;
		};
		geometry: {
			type: string;
			coordinates: number[][][];
		};
	}>;
	type: string;
}

export interface Country {
	features: Array<{
		type: string;
		properties: {
			ISO_A2: string;
			ADMIN: string;
			ISO_A3: string;
			BORDER: number;
		};
		geometry: {
			type: string;
			coordinates: number[][][];
		};
	}>;
	type: string;
}

// The subdivisions file is large, so it is only fetched once a caller
// actually needs it (i.e. when the map is switched to the regions view).
export const useSubdivisions = (enabled = true) =>
	useQuery<Subdivisions>({
		enabled,
		queryKey: ["subdivisions"],
		queryFn: () => fetch(subdivisionsGeoUrl).then((res) => res.json()),
	});

export const useCountries = () =>
	useQuery<Country>({
		queryKey: ["countries"],
		queryFn: () => fetch(countriesGeoUrl).then((res) => res.json()),
	});

const ISO_3166_2_PATTERN = /^[a-z]{2}-[a-z0-9]{1,3}$/i;

const normalizeRegionName = (value: string): string =>
	value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.trim();

/**
 * Builds the key an analytics region row is looked up by.
 *
 * Ingestion currently stores the region as MaxMind's English subdivision name
 * ("Bavaria"), while the GeoJSON carries native names ("Bayern") plus an
 * ISO-3166-2 code, so names alone do not join reliably outside English-named
 * regions. Rows that already hold an ISO code are keyed by that code instead,
 * which is the exact match the GeoJSON supports.
 */
export const regionLookupKey = (
	countryCode: string,
	region: string
): string => {
	const value = region.trim();
	if (ISO_3166_2_PATTERN.test(value)) {
		return `iso:${value.toUpperCase()}`;
	}
	return `name:${countryCode.toUpperCase()}:${normalizeRegionName(value)}`;
};

/**
 * Every key a GeoJSON subdivision feature can be matched by, most precise
 * first. 62 subdivision names are shared across countries, so name keys are
 * always country-scoped.
 */
export const featureRegionKeys = (
	iso3166_2: string | undefined,
	name: string | undefined
): string[] => {
	const keys: string[] = [];
	if (!iso3166_2) {
		return keys;
	}
	if (ISO_3166_2_PATTERN.test(iso3166_2)) {
		keys.push(`iso:${iso3166_2.toUpperCase()}`);
	}
	if (name && iso3166_2.length >= 2) {
		keys.push(
			`name:${iso3166_2.slice(0, 2).toUpperCase()}:${normalizeRegionName(name)}`
		);
	}
	return keys;
};
