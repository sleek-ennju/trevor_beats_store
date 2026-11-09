import { NextResponse } from "next/server";
import { createHmac, randomBytes } from "node:crypto";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function createOAuthState(locale: string, clientSecret: string) {
  const payload = Buffer.from(
    JSON.stringify({
      locale,
      expiresAt: Date.now() + 10 * 60 * 1000,
      nonce: randomBytes(16).toString("hex"),
    })
  ).toString("base64url");
  const signature = createHmac("sha256", clientSecret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export async function GET(request: Request) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json(
      { error: "Spotify OAuth is not configured" },
      { status: 503 }
    );
  }

  const requestUrl = new URL(request.url);
  const locale = requestUrl.searchParams.get("locale") === "fr" ? "fr" : "en";
  const state = createOAuthState(locale, clientSecret);
  const authorizeUrl = new URL("https://accounts.spotify.com/authorize");

  authorizeUrl.search = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "playlist-read-private playlist-read-collaborative",
    state,
    show_dialog: "true",
  }).toString();

  return NextResponse.redirect(authorizeUrl);
}
