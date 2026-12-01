import { NextResponse } from "next/server";
import { getAdminCredentials, getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  const { isUsingDefaultCredentials } = getAdminCredentials();

  if (!session) {
    return NextResponse.json(
      { authenticated: false, isUsingDefaultCredentials },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    username: session.username,
    isUsingDefaultCredentials,
  });
}
