export type TrendResearchInput = {
  platform: string;
  niche: string;
  targetAudience: string;
  dateRange: string;
  manualUrls: string;
  keywords: string;
};

export async function fetchTrendData(input: TrendResearchInput) {
  return {
    source: "manual-placeholder",
    input,
    note: "Live scraping is intentionally not implemented in V1. Paste notes, links, and examples; extract patterns only."
  };
}
