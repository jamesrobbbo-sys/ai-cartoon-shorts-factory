import { readDatabase } from "@/lib/database";

export default async function SettingsPage() {
  const database = await readDatabase();
  return (
    <main className="mx-auto max-w-5xl px-5 py-6">
      <p className="text-sm font-black uppercase text-ocean">Settings</p>
      <h1 className="mt-1 text-3xl font-black tracking-normal text-ink">Safety, API setup, and posting controls</h1>
      <section className="mt-6 grid gap-4">
        <div className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-black text-ink">Current Defaults</h2>
          <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            <Setting label="Default platform" value={database.settings.defaultPlatform} />
            <Setting label="Default duration" value={database.settings.defaultDuration} />
            <Setting label="Safety strictness" value={database.settings.safetyStrictness} />
            <Setting label="Auto-post enabled" value={database.settings.autoPostEnabled ? "Yes" : "No"} />
            <Setting label="Review required" value="Always yes" />
            <Setting label="Kill switch" value={database.settings.killSwitchActive ? "Active" : "Inactive"} />
          </dl>
        </div>
        <div className="rounded-panel border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-lg font-black text-ink">Environment Variables</h2>
          <p className="mt-2 text-sm text-slate-600">Create a local .env file from .env.example. Do not hardcode secrets.</p>
          <pre className="mt-4 overflow-auto rounded-panel bg-slate-900 p-4 text-sm text-white">{`OPENAI_API_KEY=
COMPOSIO_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
META_APP_ID=
META_APP_SECRET=`}</pre>
        </div>
        <div className="rounded-panel border border-amber-200 bg-amber-50 p-5 text-sm font-bold text-amber-900">
          Posting remains placeholder-only in V1. The app will never post unless a project is Approved, the exact approved version is unchanged, the kill switch is off, the final video path exists, captions and hashtags exist, AI disclosure exists, and the safety checklist passed.
        </div>
      </section>
    </main>
  );
}

function Setting({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-black text-slate-500">{label}</dt>
      <dd className="text-slate-800">{value}</dd>
    </div>
  );
}
