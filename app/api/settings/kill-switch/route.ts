import { NextResponse } from "next/server";
import { toggleKillSwitch } from "@/lib/database";

export async function POST(request: Request) {
  const { active } = (await request.json()) as { active: boolean };
  const settings = await toggleKillSwitch(active);
  return NextResponse.json(settings);
}
