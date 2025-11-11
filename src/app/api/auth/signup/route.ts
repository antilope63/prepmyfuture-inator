import { NextResponse } from "next/server";
import { supabaseAuthRequest } from "@/lib/supabase-auth";
import { supabaseRest } from "@/lib/supabase-rest";

export async function POST(request: Request) {
  const body = await request.json();
  const { email, password, username } = body;

  if (!email || !password || !username) {
    return NextResponse.json(
      { error: "email, password et username sont requis." },
      { status: 400 }
    );
  }

  try {
    const adminResponse = await supabaseAuthRequest("/auth/v1/admin/users", {
      body: {
        email,
        password,
        email_confirm: true,
        user_metadata: {
          display_name: username,
        },
      },
    });

    const user = adminResponse.user ?? adminResponse;
    if (!user || !user.id) {
      throw new Error("La création du compte n'a pas retourné d'utilisateur.");
    }

    await supabaseRest("profiles", {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: [
        {
          id: user.id,
          email: user.email?.toLowerCase(),
          display_name: username,
          stripe_customer_id: null,
          default_plan: "lite",
        },
      ],
    });

    const session = await supabaseAuthRequest("/auth/v1/token", {
      query: { grant_type: "password" },
      body: { email, password },
    });

    return NextResponse.json({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      user: {
        id: user.id,
        email: user.email,
        username,
        stripe_customer_id: null,
        profile_id: user.id,
        plan_tier: "lite",
      },
    });
  } catch (error) {
    console.error("[auth/signup]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Impossible de créer le compte.",
      },
      { status: 400 }
    );
  }
}
