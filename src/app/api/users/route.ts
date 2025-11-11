import { NextRequest, NextResponse } from "next/server";
import { supabaseRest } from "@/lib/supabase-rest";
import { deleteSupabaseUser } from "@/lib/supabase-auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email");
  const userId = searchParams.get("userId") || searchParams.get("id");

  if (!email && !userId) {
    return NextResponse.json(
      { error: "Paramètre email ou userId requis." },
      { status: 400 }
    );
  }

  try {
    const data = await supabaseRest("profiles", {
      params: {
        select: "*",
        ...(email ? { email: `eq.${email.toLowerCase()}` } : {}),
        ...(userId ? { id: `eq.${userId}` } : {}),
      },
    });

    return NextResponse.json(Array.isArray(data) ? data : data ? [data] : []);
  } catch (error) {
    console.error("[api/users] GET error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur inconnue." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId") || searchParams.get("id");

  if (!userId) {
    return NextResponse.json(
      { error: "userId est requis pour supprimer un utilisateur." },
      { status: 400 }
    );
  }

  try {
    await deleteSupabaseUser(userId);
    await supabaseRest("profiles", {
      method: "DELETE",
      params: {
        id: `eq.${userId}`,
      },
      headers: {
        Prefer: "return=minimal",
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[api/users] DELETE error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur inconnue." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { id, email, ...updates } = body;

  if (!id && !email) {
    return NextResponse.json(
      { error: "id ou email requis pour mettre à jour un utilisateur." },
      { status: 400 }
    );
  }

  try {
    const params: Record<string, string> = {
      select: "*",
      limit: "1",
      ...(id ? { id: `eq.${id}` } : {}),
      ...(email ? { email: `eq.${email.toLowerCase()}` } : {}),
    };

    const data = await supabaseRest("profiles", {
      method: "PATCH",
      params,
      headers: {
        Prefer: "return=representation",
      },
      body: updates,
    });

    return NextResponse.json(Array.isArray(data) ? data[0] : data);
  } catch (error) {
    console.error("[api/users] PATCH error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur inconnue." },
      { status: 500 }
    );
  }
}
