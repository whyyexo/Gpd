const IDENTITY = "https://identitytoolkit.googleapis.com/v1";
const SECURE_TOKEN = "https://securetoken.googleapis.com/v1/token";

export type FirebaseIdentity = {
  id: string;
  name: string;
  email: string;
};

export type SignedAccount = FirebaseIdentity & { refreshToken: string };

type IdentityPayload = {
  localId?: string;
  email?: string;
  idToken?: string;
  refreshToken?: string;
  displayName?: string;
  users?: { localId?: string; email?: string; displayName?: string }[];
  error?: { message?: string };
};

function apiKey() {
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!key) throw new Error("Firebase n'est pas configuré.");
  return key;
}

function identityError(code: string) {
  if (code.startsWith("EMAIL_EXISTS")) {
    return new Error("Un compte existe déjà avec ce courriel.");
  }
  if (code.startsWith("INVALID_EMAIL")) return new Error("Courriel invalide.");
  if (code.startsWith("WEAK_PASSWORD")) {
    return new Error("Le mot de passe doit contenir au moins 8 caractères.");
  }
  if (code.startsWith("OPERATION_NOT_ALLOWED")) {
    return new Error("L'authentification par courriel n'est pas activée dans Firebase.");
  }
  if (
    code.startsWith("INVALID_LOGIN_CREDENTIALS") ||
    code.startsWith("INVALID_PASSWORD") ||
    code.startsWith("EMAIL_NOT_FOUND")
  ) {
    return new Error("INVALID_LOGIN");
  }
  return new Error("Impossible de joindre les comptes.");
}

async function postIdentity(path: string, body: Record<string, unknown>) {
  const response = await fetch(`${IDENTITY}/${path}?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as IdentityPayload;
  if (!response.ok) throw identityError(data.error?.message ?? "");
  return data;
}

function toSigned(data: IdentityPayload, name: string): SignedAccount {
  if (!data.localId || !data.email || !data.refreshToken) {
    throw new Error("Impossible de joindre les comptes.");
  }
  return {
    id: data.localId,
    name: name || data.displayName || data.email,
    email: data.email,
    refreshToken: data.refreshToken,
  };
}

export async function signUpWithEmail(input: { name: string; email: string; password: string }) {
  const created = await postIdentity("accounts:signUp", {
    email: input.email,
    password: input.password,
    returnSecureToken: true,
  });
  if (!created.idToken) throw new Error("Impossible de joindre les comptes.");
  const named = await postIdentity("accounts:update", {
    idToken: created.idToken,
    displayName: input.name,
    returnSecureToken: true,
  });
  return toSigned(
    {
      ...created,
      displayName: input.name,
      refreshToken: named.refreshToken || created.refreshToken,
    },
    input.name,
  );
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const data = await postIdentity("accounts:signInWithPassword", {
      email,
      password,
      returnSecureToken: true,
    });
    return toSigned(data, data.displayName ?? "");
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_LOGIN") return null;
    throw error;
  }
}

export async function accountFromRefresh(refreshToken: string): Promise<FirebaseIdentity | null> {
  const response = await fetch(`${SECURE_TOKEN}?key=${apiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  const token = (await response.json()) as { id_token?: string };
  if (!response.ok || !token.id_token) return null;

  const data = await postIdentity("accounts:lookup", { idToken: token.id_token });
  const user = data.users?.[0];
  if (!user?.localId || !user.email) return null;
  return {
    id: user.localId,
    name: user.displayName || user.email,
    email: user.email,
  };
}
