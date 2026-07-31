const RSS2JSON_BASE_URL =
	"https://api.rss2json.com/v1/api.json?rss_url=";

const FEEDS = [
	{
		name: "The Hacker News",
		url: "https://feeds.feedburner.com/TheHackersNews",
	},
	{
		name: "BleepingComputer",
		url: "https://www.bleepingcomputer.com/feed/",
	},
	{
		name: "CISA News",
		url: "https://www.cisa.gov/cybersecurity-advisories/all.xml",
	},
];

export const fetchSecurityNews = async () => {
	try {
		const feedPromises = FEEDS.map(async (feed) => {
			const res = await fetch(
				`${RSS2JSON_BASE_URL}${encodeURIComponent(feed.url)}`,
			);
			if (!res.ok) return [];

			const data = await res.json();
			if (data.status !== "ok") return [];

			return (data.items || []).map((item) => ({
				id: item.guid || item.link,
				title: item.title,
				source: feed.name,
				link: item.link,
				pubDate: item.pubDate,
				excerpt:
					item.description
						?.replace(/<[^>]*>?/gm, "")
						.slice(0, 180) + "...",
				author: item.author || feed.name,
			}));
		});

		const results = await Promise.all(feedPromises);
		const combinedNews = results.flat();

		// Deduplicate articles by title and sort by latest date
		const uniqueNews = Array.from(
			new Map(
				combinedNews.map((item) => [
					item.title,
					item,
				]),
			).values(),
		).sort(
			(a, b) =>
				new Date(b.pubDate) - new Date(a.pubDate),
		);

		return uniqueNews;
	} catch (error) {
		console.error(
			"Error fetching security news feeds:",
			error,
		);
		throw error;
	}
};
