const EPSS_API_BASE = "https://api.first.org/data/v1/epss";

/**
 * Fetches real-time EPSS probability scores for a given list of CVE IDs
 * @param {Array<string>} cveList - Array of CVE IDs (e.g., ['CVE-2023-23397', 'CVE-2021-44228'])
 */
export const fetchEpssScores = async (cveList = []) => {
	if (!cveList || cveList.length === 0) return {};

	try {
		// API accepts comma-separated CVE strings (limit batch to top 30 to stay performant)
		const cveParam = cveList.slice(0, 30).join(",");
		const response = await fetch(
			`${EPSS_API_BASE}?cve=${cveParam}`,
		);

		if (!response.ok) {
			throw new Error(
				`EPSS API error: ${response.statusText}`,
			);
		}

		const json = await response.json();
		const epssMap = {};

		if (json.data && Array.isArray(json.data)) {
			json.data.forEach((item) => {
				epssMap[item.cve] = {
					epss: parseFloat(item.epss), // e.g. 0.9723 = 97.23% probability
					percentile: parseFloat(item.percentile),
				};
			});
		}

		return epssMap;
	} catch (error) {
		console.error(
			"Error fetching EPSS telemetry:",
			error,
		);
		return {};
	}
};
