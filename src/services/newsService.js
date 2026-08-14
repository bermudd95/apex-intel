const RSS2JSON_BASE_URL =
	"https://api.rss2json.com/v1/api.json?rss_url=";

const FEEDS = [
	{
		name: "The Hacker News",
		url: "https://feeds.feedburner.com/TheHackersNews",
	},
	{
		name: "SecurityWeek",
		url: "https://www.securityweek.com/feed/",
	},
];

export const fetchSecurityNews = async () => {
	try {
		const feedPromises = FEEDS.map(async (feed) => {
			try {
				const res = await fetch(
					`${RSS2JSON_BASE_URL}${encodeURIComponent(feed.url)}`,
				);
				if (!res.ok) return [];

				const data = await res.json();
				if (data.status !== "ok" || !data.items)
					return [];

				return data.items.map((item) => ({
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
			} catch (err) {
				console.warn(
					`Failed to fetch feed ${feed.name}:`,
					err,
				);
				return [];
			}
		});

		const results = await Promise.all(feedPromises);
		const combinedNews = results.flat();

		return Array.from(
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
	} catch (error) {
		console.error(
			"Error fetching security news feeds:",
			error,
		);
		return [];
	}
};
