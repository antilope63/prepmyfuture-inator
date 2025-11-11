const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.warn(
    "[supabase-auth] SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant. Les appels d'authentification échoueront tant que ces variables ne seront pas définies."
  );
}

interface SupabaseAuthOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: any;
  headers?: Record<string, string>;
  query?: Record<string, string>;
}

export async function supabaseAuthRequest(
  path: string,
  { method = "POST", body, headers = {}, query }: SupabaseAuthOptions = {}
) {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error("Supabase non configuré (URL ou clé manquante).");
  }

  const url = new URL(`${supabaseUrl}${path.startsWith("/") ? "" : "/"}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url.toString(), {
    method,
    headers: {
      apikey: supabaseServiceRoleKey,
      Authorization: `Bearer ${supabaseServiceRoleKey}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      (payload && (payload.error_description || payload.error || payload.message)) ||
      `Supabase auth error (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export async function deleteSupabaseUser(userId: string) {
  return supabaseAuthRequest(`/auth/v1/admin/users/${userId}`, {
    method: "DELETE",
  });
}
