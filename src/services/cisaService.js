// Uses Vite proxy in development, falls back to CORS proxy for static production builds
const CISA_KEV_URL = import.meta.env.DEV
	? "/api/cisa/sites/default/files/feeds/known_exploited_vulnerabilities.json"
	: "https://api.allorigins.win/raw?url=" +
		encodeURIComponent(
			"https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
		);

export const fetchCisaKevCatalog = async () => {
	try {
		const response = await fetch(CISA_KEV_URL);
		if (!response.ok) {
			throw new Error(
				`Failed to fetch CISA KEV feed: ${response.statusText}`,
			);
		}

		const data = await response.json();

		const vulnerabilities = (
			data.vulnerabilities || []
		).map((item) => ({
			cveID: item.cveID,
			vendorProject: item.vendorProject,
			product: item.product,
			vulnerabilityName: item.vulnerabilityName,
			dateAdded: item.dateAdded,
			shortDescription: item.shortDescription,
			requiredAction: item.requiredAction,
			dueDate: item.dueDate,
			knownRansomwareCampaignUse:
				item.knownRansomwareCampaignUse ||
				"Unknown",
		}));

		return {
			title:
				data.title ||
				"CISA Known Exploited Vulnerabilities Catalog",
			count: data.count || vulnerabilities.length,
			dateReleased: data.dateReleased,
			vulnerabilities,
		};
	} catch (error) {
		console.error(
			"Error in fetchCisaKevCatalog:",
			error,
		);
		return { vulnerabilities: [] }; // Return empty array so UI doesn't crash
	}
};
