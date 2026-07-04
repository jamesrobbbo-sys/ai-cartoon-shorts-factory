export async function uploadToTikTok() {
  return {
    ready: Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET),
    message: "TikTok Content Posting API placeholder. OAuth setup is required before real posting."
  };
}
