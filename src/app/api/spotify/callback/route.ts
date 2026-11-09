import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
      })[character] ?? character
  );
}

function renderResultPage({
  title,
  message,
  refreshToken,
  locale,
}: {
  title: string;
  message: string;
  refreshToken?: string;
  locale: string;
}) {
  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message);
  const safeRefreshToken = refreshToken ? escapeHtml(refreshToken) : undefined;
  const tokenMarkup = refreshToken
    ? `<div class="token-block">
        <p>Add this value to Vercel and <code>.env.local</code> as <code>SPOTIFY_REFRESH_TOKEN</code>.</p>
        <textarea readonly aria-label="Spotify refresh token">${safeRefreshToken}</textarea>
        <p class="warning">Treat this token like a password. Do not send it in chat or commit it to Git.</p>
      </div>`
    : "";

  return `<!doctype html>
  <html lang="${locale}">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="robots" content="noindex,nofollow" />
      <title>${safeTitle} | Trevor Beats</title>
      <style>
        :root { color-scheme: dark; font-family: Inter, Arial, sans-serif; }
        * { box-sizing: border-box; }
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #050505; color: #fff; padding: 24px; }
        main { width: min(680px, 100%); border: 1px solid #242424; border-radius: 28px; background: #0c0c0c; padding: clamp(28px, 6vw, 56px); }
        .eyebrow { color: #1ea654; text-transform: uppercase; letter-spacing: .18em; font-size: 12px; font-weight: 700; }
        h1 { margin: 14px 0 12px; font-size: clamp(32px, 7vw, 56px); line-height: 1; }
        p { color: #b8b8b8; line-height: 1.65; }
        code { color: #8fe0ad; }
        textarea { width: 100%; min-height: 140px; margin-top: 12px; resize: vertical; border: 1px solid #303030; border-radius: 14px; background: #050505; color: #fff; padding: 16px; }
        .token-block { margin-top: 28px; }
        .warning { font-size: 13px; color: #f4b4b4; }
        a { display: inline-flex; margin-top: 24px; border-radius: 999px; background: #1ea654; color: #fff; padding: 13px 20px; text-decoration: none; font-weight: 700; }
      </style>
    </head>
    <body>
      <main>
        <div class="eyebrow">Trevor Beats Spotify connection</div>
        <h1>${safeTitle}</h1>
        <p>${safeMessage}</p>
        ${tokenMarkup}
        <a href="/${locale}/works">Return to Selected Works</a>
      </main>
    </body>
  </html>`;
}

async function persistRefreshTokenLocally(refreshToken: string) {
  const envPath = path.join(process.cwd(), ".env.local");
  const currentEnv = await readFile(envPath, "utf8").catch(() => "");
  const tokenLine = `SPOTIFY_REFRESH_TOKEN=${refreshToken}`;
  const nextEnv = /^SPOTIFY_REFRESH_TOKEN=.*$/m.test(currentEnv)
    ? currentEnv.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, tokenLine)
    : `${currentEnv.trimEnd()}\n${tokenLine}\n`;

  await writeFile(envPath, nextEnv, "utf8");
}

function verifyOAuthState(state: string | null, clientSecret: string) {
  if (!state) {
    return null;
  }

  const [payload, signature] = state.split(".");

  if (!payload || !signature) {
    return null;
  }

  const expectedSignature = createHmac("sha256", clientSecret)
    .update(payload)
    .digest();
  const receivedSignature = Buffer.from(signature, "base64url");

  if (
    expectedSignature.length !== receivedSignature.length ||
    !timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    return null;
  }

  try {
    const statePayload = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { locale?: string; expiresAt?: number };

    if (!statePayload.expiresAt || statePayload.expiresAt < Date.now()) {
      return null;
    }

    return statePayload.locale === "fr" ? "fr" : "en";
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json(
      { error: "Spotify OAuth is not configured" },
      { status: 503 }
    );
  }

  const receivedState = request.nextUrl.searchParams.get("state");
  const locale = verifyOAuthState(receivedState, clientSecret);
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  if (error || !code || !locale) {
    return new NextResponse(
      renderResultPage({
        title: "Connection not completed",
        message:
          "Spotify did not complete the authorization or the security state did not match. Please start the connection again.",
        locale: locale ?? "en",
      }),
      {
        status: 400,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  const tokenPayload = (await tokenResponse.json()) as {
    refresh_token?: string;
    error_description?: string;
  };

  if (!tokenResponse.ok || !tokenPayload.refresh_token) {
    return new NextResponse(
      renderResultPage({
        title: "Spotify rejected the connection",
        message:
          tokenPayload.error_description ??
          "No refresh token was returned. Start the connection again and approve access.",
        locale,
      }),
      {
        status: 502,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const isLocalDevelopment = process.env.NODE_ENV !== "production";

  if (isLocalDevelopment) {
    await persistRefreshTokenLocally(tokenPayload.refresh_token);
  }

  const response = new NextResponse(
    renderResultPage({
      title: "Spotify is connected",
      message: isLocalDevelopment
        ? "Trevor has authorized access and the refresh token was saved securely to .env.local. Restart the development server to load the live catalogue."
        : "Trevor has authorized access to his catalogue. Complete the final secure environment-variable step below.",
      refreshToken: isLocalDevelopment
        ? undefined
        : tokenPayload.refresh_token,
      locale,
    }),
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );

  return response;
}
