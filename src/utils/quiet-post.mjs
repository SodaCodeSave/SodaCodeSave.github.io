// A dedicated editorial category, not a privacy or authentication boundary.
export function isQuietPost(metadata) {
	return (
		typeof metadata?.category === "string" &&
		metadata.category.trim() === "负能量"
	);
}
