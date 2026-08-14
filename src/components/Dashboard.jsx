import { useState, useEffect } from "react";
import { fetchEpssScores } from "../services/epssService";
import { ThreatCard } from "./ThreatCard";
import { fetchCisaKevCatalog } from "../services/cisaService";
import { fetchSecurityNews } from "../services/newsService";
import {
	filterIntelData,
	THREAT_CATEGORIES,
} from "../utils/intelFilter";

export const Dashboard = () => {
	const [activeTab, setActiveTab] = useState("kev"); // 'kev' or 'news'
	const [kevData, setKevData] = useState([]);
	const [newsData, setNewsData] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategory, setSelectedCategory] =
		useState("All");

	const [epssScores, setEpssScores] = useState({});

	useEffect(() => {
		const loadData = async () => {
			try {
				setLoading(true);
				const [cisaRes, newsRes] =
					await Promise.all([
						fetchCisaKevCatalog(),
						fetchSecurityNews(),
					]);

				const vulns = cisaRes.vulnerabilities || [];
				setKevData(vulns);
				setNewsData(newsRes || []);

				// Fetch EPSS scores for top active KEV CVEs
				const cveIds = vulns
					.map((v) => v.cveID)
					.filter(Boolean);
				const epssResult =
					await fetchEpssScores(cveIds);
				setEpssScores(epssResult);
			} catch (err) {
				setError(
					"Failed to load threat intelligence feeds.",
				);
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, []);

	const rawData =
		activeTab === "kev" ? kevData : newsData;
	const filteredData = filterIntelData(
		rawData,
		searchQuery,
		selectedCategory,
	);

	return (
		<div
			style={{
				padding: "2rem",
				backgroundColor: "#0f172a",
				minHeight: "100vh",
				color: "#f8fafc",
				fontFamily: "sans-serif",
			}}
		>
			{/* Header */}
			<header
				style={{
					marginBottom: "2rem",
					borderBottom: "1px solid #334155",
					pb: "1rem",
				}}
			>
				<h1
					style={{
						fontSize: "2rem",
						margin: 0,
						color: "#38bdf8",
					}}
				>
					⚡ ApexIntel
				</h1>
				<p
					style={{
						color: "#94a3b8",
						marginTop: "0.25rem",
					}}
				>
					Real-Time Cyber Threat Intelligence &
					Vulnerability Telemetry
				</p>
			</header>

			{/* Control Bar */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: "1rem",
					marginBottom: "1.5rem",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				{/* Feed Switcher */}
				<div
					style={{
						display: "flex",
						gap: "0.5rem",
						background: "#1e293b",
						padding: "0.25rem",
						borderRadius: "6px",
					}}
				>
					<button
						onClick={() => setActiveTab("kev")}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "4px",
							cursor: "pointer",
							fontWeight: "bold",
							backgroundColor:
								activeTab === "kev"
									? "#0284c7"
									: "transparent",
							color: "#fff",
						}}
					>
						CISA KEV ({kevData.length})
					</button>
					<button
						onClick={() => setActiveTab("news")}
						style={{
							padding: "0.5rem 1rem",
							border: "none",
							borderRadius: "4px",
							cursor: "pointer",
							fontWeight: "bold",
							backgroundColor:
								activeTab === "news"
									? "#0284c7"
									: "transparent",
							color: "#fff",
						}}
					>
						Security News ({newsData.length})
					</button>
				</div>

				{/* Search Bar */}
				<input
					type="text"
					placeholder="Search CVE ID, ransomware, vendor..."
					value={searchQuery}
					onChange={(e) =>
						setSearchQuery(e.target.value)
					}
					style={{
						padding: "0.6rem 1rem",
						borderRadius: "6px",
						border: "1px solid #334155",
						backgroundColor: "#1e293b",
						color: "#fff",
						width: "300px",
					}}
				/>
			</div>

			{/* Category Filter Pills */}
			<div
				style={{
					display: "flex",
					gap: "0.5rem",
					marginBottom: "2rem",
					flexWrap: "wrap",
				}}
			>
				{THREAT_CATEGORIES.map((cat) => (
					<button
						key={cat}
						onClick={() =>
							setSelectedCategory(cat)
						}
						style={{
							padding: "0.4rem 0.8rem",
							fontSize: "0.85rem",
							borderRadius: "20px",
							border: "1px solid #334155",
							cursor: "pointer",
							backgroundColor:
								selectedCategory === cat
									? "#38bdf8"
									: "#1e293b",
							color:
								selectedCategory === cat
									? "#0f172a"
									: "#94a3b8",
							fontWeight:
								selectedCategory === cat
									? "bold"
									: "normal",
						}}
					>
						{cat}
					</button>
				))}
			</div>

			{/* Feed Status */}
			{loading && (
				<p style={{ color: "#94a3b8" }}>
					Ingesting live telemetry feeds...
				</p>
			)}
			{error && (
				<p style={{ color: "#ef4444" }}>{error}</p>
			)}

			{/* Grid Display of Threat Cards */}
			{!loading && !error && (
				<div
					style={{
						display: "grid",
						gridTemplateColumns:
							"repeat(auto-fill, minmax(320px, 1fr))",
						gap: "1.5rem",
					}}
				>
					{filteredData.map((item, idx) => (
						<ThreatCard
							key={
								item.cveID || item.id || idx
							}
							item={item}
							type={activeTab}
							epssData={epssScores}
						/>
					))}
				</div>
			)}
		</div>
	);
};
