import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const HISTORY_PATH = path.join(process.cwd(), "data", "history.json");

export async function GET() {
  try {
    const raw = await fs.readFile(HISTORY_PATH, "utf-8");
    const items = JSON.parse(raw);
    return NextResponse.json({ items });
  } catch (e: any) {
    return NextResponse.json(
      { error: "Failed to read history", detail: String(e?.message ?? e) },
      { status: 500 }
    );
  }
}
