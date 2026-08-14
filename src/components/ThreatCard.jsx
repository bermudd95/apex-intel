export const ThreatCard = ({ item, type, epssData }) => {
	const isKev = type === "kev";

	// Format EPSS probability badge color
	const epssScore = isKev && epssData?.[item.cveID]?.epss;
	const epssPercentage = epssScore
		? (epssScore * 100).toFixed(1)
		: null;

	const getEpssColor = (score) => {
		if (score >= 50) return "#ef4444"; // High probability (Red)
		if (score >= 15) return "#f59e0b"; // Moderate probability (Amber)
		return "#10b981"; // Low probability (Green)
	};

	return (
		<div
			style={{
				backgroundColor: "#1e293b",
				borderRadius: "8px",
				padding: "1.25rem",
				border: "1px solid #334155",
				display: "flex",
				flexDirection: "column",
				justify: "space-between",
				gap: "1rem",
				boxShadow:
					"0 4px 6px -1px rgba(0, 0, 0, 0.1)",
			}}
		>
			<div>
				{/* Header Badges */}
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: "0.75rem",
					}}
				>
					{isKev ? (
						<span
							style={{
								backgroundColor: "#0284c7",
								color: "#fff",
								fontSize: "0.75rem",
								fontWeight: "bold",
								padding: "0.2rem 0.5rem",
								borderRadius: "4px",
							}}
						>
							{item.cveID}
						</span>
					) : (
						<span
							style={{
								backgroundColor: "#475569",
								color: "#e2e8f0",
								fontSize: "0.75rem",
								fontWeight: "bold",
								padding: "0.2rem 0.5rem",
								borderRadius: "4px",
							}}
						>
							{item.source}
						</span>
					)}

					{/* EPSS Score Pill for CVEs */}
					{isKev && epssPercentage && (
						<span
							style={{
								backgroundColor:
									getEpssColor(
										parseFloat(
											epssPercentage,
										),
									),
								color: "#fff",
								fontSize: "0.75rem",
								fontWeight: "bold",
								padding: "0.2rem 0.5rem",
								borderRadius: "4px",
							}}
						>
							EPSS: {epssPercentage}%
						</span>
					)}

					{!isKev && (
						<span
							style={{
								color: "#94a3b8",
								fontSize: "0.75rem",
							}}
						>
							{new Date(
								item.pubDate,
							).toLocaleDateString()}
						</span>
					)}
				</div>

				{/* Card Title */}
				<h3
					style={{
						fontSize: "1.1rem",
						margin: "0 0 0.5rem 0",
						color: "#f8fafc",
						lineHeight: "1.4",
					}}
				>
					{isKev
						? item.vulnerabilityName
						: item.title}
				</h3>

				{/* Vendor / Product Meta */}
				{isKev && (
					<p
						style={{
							fontSize: "0.85rem",
							color: "#38bdf8",
							margin: "0 0 0.5rem 0",
							fontWeight: "500",
						}}
					>
						Vendor: {item.vendorProject} |
						Product: {item.product}
					</p>
				)}

				{/* Description / Summary */}
				<p
					style={{
						fontSize: "0.875rem",
						color: "#94a3b8",
						margin: 0,
						lineHeight: "1.5",
					}}
				>
					{isKev
						? item.shortDescription
						: item.excerpt}
				</p>
			</div>

			{/* Footer / Required Action */}
			{isKev ? (
				<div
					style={{
						borderTop: "1px solid #334155",
						pt: "0.75rem",
						marginTop: "0.5rem",
					}}
				>
					<p
						style={{
							fontSize: "0.75rem",
							color: "#f59e0b",
							margin: 0,
						}}
					>
						<strong>Action:</strong>{" "}
						{item.requiredAction}
					</p>
					<p
						style={{
							fontSize: "0.75rem",
							color: "#64748b",
							marginTop: "0.25rem",
						}}
					>
						Due Date: {item.dueDate}
					</p>
				</div>
			) : (
				<a
					href={item.link}
					target="_blank"
					rel="noopener noreferrer"
					style={{
						color: "#38bdf8",
						fontSize: "0.85rem",
						fontWeight: "bold",
						textDecoration: "none",
						alignSelf: "flex-start",
					}}
				>
					Read Full Advisory →
				</a>
			)}
		</div>
	);
};
