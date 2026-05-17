import { type NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

// POST /api/revalidate
// Body: { path: "/catalog" }
// Header: Authorization: Bearer <REVALIDATION_SECRET>
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (token !== process.env.REVALIDATION_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { path } = body as { path?: string };

    if (!path) {
      return NextResponse.json({ error: "Missing path" }, { status: 400 });
    }

    revalidatePath(path);
    console.info(`[Revalidation] Revalidated: ${path}`);

    return NextResponse.json({ revalidated: true, path });
  } catch (error) {
    console.error("[Revalidation] Error:", error);
    return NextResponse.json({ error: "Revalidation failed" }, { status: 500 });
  }
}
