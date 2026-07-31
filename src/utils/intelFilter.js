export const THREAT_CATEGORIES = [
	"All",
	"Zero-Day",
	"Ransomware",
	"Phishing",
	"Cloud / IAM",
	"Critical Vulnerability",
];

export const filterIntelData = (
	items = [],
	searchQuery = "",
	selectedCategory = "All",
) => {
	return items.filter((item) => {
		const textToSearch =
			`${item.title || ""} ${item.vulnerabilityName || ""} ${item.shortDescription || ""} ${item.cveID || ""} ${item.excerpt || ""}`.toLowerCase();

		const matchesSearch =
			searchQuery === "" ||
			textToSearch.includes(
				searchQuery.toLowerCase(),
			);

		let matchesCategory = true;
		if (selectedCategory !== "All") {
			const categoryTerm =
				selectedCategory.toLowerCase();
			if (selectedCategory === "Zero-Day") {
				matchesCategory =
					textToSearch.includes("zero-day") ||
					textToSearch.includes("0-day");
			} else if (selectedCategory === "Ransomware") {
				matchesCategory =
					textToSearch.includes("ransomware") ||
					(item.knownRansomwareCampaignUse &&
						item.knownRansomwareCampaignUse !==
							"Unknown");
			} else if (selectedCategory === "Cloud / IAM") {
				matchesCategory =
					textToSearch.includes("cloud") ||
					textToSearch.includes("iam") ||
					textToSearch.includes("azure") ||
					textToSearch.includes("aws");
			} else if (
				selectedCategory ===
				"Critical Vulnerability"
			) {
				matchesCategory =
					textToSearch.includes("cve-") ||
					textToSearch.includes("critical");
			} else {
				matchesCategory =
					textToSearch.includes(categoryTerm);
			}
		}

		return matchesSearch && matchesCategory;
	});
};
