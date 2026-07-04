import { NextResponse } from "next/server";
import { createProject, getProjects } from "@/lib/database";
import type { ProjectInput } from "@/lib/types";

export async function GET() {
  return NextResponse.json(await getProjects());
}

export async function POST(request: Request) {
  const input = (await request.json()) as ProjectInput;
  const project = await createProject(input);
  return NextResponse.json(project, { status: 201 });
}
