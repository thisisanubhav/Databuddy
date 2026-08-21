export interface MiniChartDataPoint {
	date: string;
	value: number;
}

export interface ProcessedMiniChartData {
	data: MiniChartDataPoint[];
	hasAnyData: boolean;
	hasHistoricalData: boolean;
	totalViews: number;
	trend: {
		type: "up" | "down" | "neutral";
		value: number;
	} | null;
}

export interface CountryData {
	country: string;
	country_code?: string;
	pageviews: number;
	visitors: number;
}

export interface RegionData {
	country_code?: string;
	country_name?: string;
	pageviews: number;
	region: string;
	visitors: number;
}

export interface LocationData {
	countries: CountryData[];
	regions: RegionData[];
}

export interface WebsiteBasic {
	domain: string;
	id: string;
	name?: string | null;
}
