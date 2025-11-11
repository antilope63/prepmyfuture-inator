import { NextRequest, NextResponse } from "next/server";
import { supabaseAuthRequest } from "@/lib/supabase-auth";
import { supabaseRest } from "@/lib/supabase-rest";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { email, password } = body;

  if (!email || !password) {
    return NextResponse.json(
      { error: "email et password sont requis." },
      { status: 400 }
    );
  }

  try {
    const session = await supabaseAuthRequest("/auth/v1/token", {
      query: { grant_type: "password" },
      body: { email, password },
    });

    const user = session.user;
    if (!user) {
      throw new Error("Utilisateur introuvable dans la réponse Supabase.");
    }

    const profiles = await supabaseRest("profiles", {
      params: {
        select: "*",
        id: `eq.${user.id}`,
        limit: "1",
      },
    });

    const profile = Array.isArray(profiles) ? profiles[0] : null;

    return NextResponse.json({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      user: {
        id: user.id,
        email: user.email,
        username:
          profile?.display_name ||
          user.user_metadata?.display_name ||
          user.email?.split("@")[0],
        stripe_customer_id: profile?.stripe_customer_id ?? null,
        profile_id: profile?.id || user.id,
        plan_tier: profile?.default_plan || "lite",
      },
    });
  } catch (error) {
    console.error("[auth/login]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Impossible de se connecter.",
      },
      { status: 401 }
    );
  }
}
