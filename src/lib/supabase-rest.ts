const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.warn(
    "[supabase-rest] SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant. Les appels Supabase échoueront tant que ces variables ne seront pas renseignées."
  );
}

interface SupabaseRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, string>;
}

export async function supabaseRest(
  path: string,
  { method = "GET", headers = {}, body, params }: SupabaseRequestOptions = {}
) {
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error("Supabase non configuré (URL ou clé manquante).");
  }

  const url = new URL(`${supabaseUrl}/rest/v1/${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, value);
      }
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

  if (!response.ok) {
    const errorPayload = await response.text();
    throw new Error(
      `Supabase REST error (${response.status}): ${
        errorPayload || "unknown error"
      }`
    );
  }

  if (response.status === 204) return null;
  return response.json();
}
