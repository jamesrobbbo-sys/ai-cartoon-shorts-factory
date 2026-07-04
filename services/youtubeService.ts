export async function uploadToYouTube() {
  return {
    ready: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    message: "YouTube Data API upload placeholder. OAuth setup is required before real posting."
  };
}
