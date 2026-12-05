import { NextResponse } from "next/server";
import { getReelsList } from "@/lib/site";

export async function GET() {
  const reels = await getReelsList({ revalidate: 300 });
  return NextResponse.json({ results: reels });
}
