import { NextRequest, NextResponse } from "next/server";
import { supabaseRest } from "@/lib/supabase-rest";
import { randomUUID } from "crypto";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  const id = searchParams.get("id");

  if (!email && !id) {
    return NextResponse.json(
      { error: "Fournissez un email ou un id pour récupérer un profil." },
      { status: 400 }
    );
  }

  try {
    const data = await supabaseRest("profiles", {
      params: {
        select: "*",
        limit: "1",
        ...(email ? { email: `eq.${email.toLowerCase()}` } : {}),
        ...(id ? { id: `eq.${id}` } : {}),
      },
      headers: {
        Prefer: "count=exact",
      },
    });

    return NextResponse.json(Array.isArray(data) ? data[0] ?? null : null);
  } catch (error) {
    console.error("[api/profiles] GET error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Erreur Supabase inconnue.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { email, display_name, stripe_customer_id, default_plan = "lite" } =
    body;

  if (!email) {
    return NextResponse.json(
      { error: "email est requis pour créer un profil." },
      { status: 400 }
    );
  }

  const profileId = body.id || randomUUID();

  try {
    const data = await supabaseRest("profiles", {
      method: "POST",
      headers: {
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: [
        {
          id: profileId,
          email: email.toLowerCase(),
          display_name: display_name || null,
          stripe_customer_id: stripe_customer_id || null,
          default_plan,
        },
      ],
    });

    return NextResponse.json(Array.isArray(data) ? data[0] : data);
  } catch (error) {
    console.error("[api/profiles] POST error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Erreur Supabase inconnue.",
      },
      { status: 500 }
    );
  }
}
