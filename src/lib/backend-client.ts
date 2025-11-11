type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

const backendBaseUrl =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://prep-extention.vercel.app";

const backendAdminKey =
  process.env.BACKEND_API_KEY || process.env.ADMIN_LICENSE_KEY || "";

interface BackendRequestOptions {
  path: string;
  method?: HttpMethod;
  body?: any;
  headers?: Record<string, string>;
}

async function backendRequest<T>({
  path,
  method = "GET",
  body,
  headers = {},
}: BackendRequestOptions): Promise<T> {
  const url = `${backendBaseUrl}${path}`;

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Backend request failed (${response.status}): ${errorText || "unknown"}`
    );
  }

  return (await response.json()) as T;
}

export interface RegisterLicensePayload {
  profile_id: string;
  plan_tier: string;
  plan?: string;
  status?: string;
  expires_at?: string;
  request_quota?: number;
  stripe_customer_id?: string;
}

export async function registerLicense(payload: RegisterLicensePayload) {
  if (!backendAdminKey) {
    throw new Error(
      "BACKEND_API_KEY (ou ADMIN_LICENSE_KEY) est requis pour appeler /licenses/register."
    );
  }

  return backendRequest({
    path: "/licenses/register",
    method: "POST",
    body: {
      plan: "managed",
      status: "active",
      ...payload,
    },
    headers: {
      "x-backend-key": backendAdminKey,
    },
  });
}

export interface ReleaseDevicePayload {
  license_key: string;
}

export async function releaseDevice(payload: ReleaseDevicePayload) {
  if (!backendAdminKey) {
    throw new Error(
      "BACKEND_API_KEY (ou ADMIN_LICENSE_KEY) est requis pour appeler /licenses/release."
    );
  }

  return backendRequest({
    path: "/licenses/release",
    method: "POST",
    body: payload,
    headers: {
      "x-backend-key": backendAdminKey,
    },
  });
}

export interface LicenseCheckPayload {
  license_key: string;
  device_id?: string | null;
  extension_version?: string;
}

export async function checkLicense(payload: LicenseCheckPayload) {
  return backendRequest({
    path: "/licenses/check",
    method: "POST",
    body: payload,
  });
}
