import { sign } from "node:crypto";
import { getAdminDashboardHome } from "@/lib/api/admin-dashboard-api";

const tokenUrl = "https://oauth2.googleapis.com/token";
const propertyId = "564935900";
const metrics = ["activeUsers", "sessions", "screenPageViews"];
const dateRanges = [{ startDate: "28daysAgo", endDate: "yesterday" }];

function breakdown(dimension: string, metric: string, limit: number, chronological = false) {
  return {
    dateRanges,
    dimensions: [{ name: dimension }],
    metrics: [{ name: metric }],
    limit,
    orderBys: chronological
      ? [{ dimension: { dimensionName: dimension } }]
      : [{ metric: { metricName: metric }, desc: true }],
  };
}

type ReportRow = {
  dimensionValues?: { value: string }[];
  metricValues?: { value: string }[];
};

function readBreakdown(report: { rows?: ReportRow[] }) {
  return (report.rows ?? []).map((row) => {
    const label = row.dimensionValues?.[0]?.value;
    const value = Number(row.metricValues?.[0]?.value);
    if (!label || !Number.isSafeInteger(value) || value < 0) {
      throw new Error("Invalid GA4 breakdown");
    }
    return { label, value };
  });
}

function reply(data: object, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply({ error: "Sign in as an administrator." }, 401);

  try {
    const admin = await getAdminDashboardHome(token);
    if (!admin.success || !admin.data?.stats?.stats) {
      return reply({ error: "Admin access required." }, 403);
    }
  } catch {
    return reply({ error: "Admin session could not be verified." }, 403);
  }

  try {
    const credential = JSON.parse(process.env.GA4_SERVICE_ACCOUNT_JSON ?? "null");
    if (typeof credential?.client_email !== "string" || typeof credential?.private_key !== "string") {
      return reply({ error: "Analytics credentials are unavailable." }, 503);
    }

    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const now = Math.floor(Date.now() / 1000);
    const claims = encode({
      iss: credential.client_email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: tokenUrl,
      iat: now,
      exp: now + 300,
    });
    const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${claims}`;
    const signature = sign("RSA-SHA256", Buffer.from(unsigned), credential.private_key);
    const auth = await fetch(tokenUrl, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${unsigned}.${signature.toString("base64url")}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!auth.ok) throw new Error("GA4 authentication failed");
    const { access_token: accessToken } = await auth.json();
    if (typeof accessToken !== "string") throw new Error("GA4 access token missing");

    const report = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:batchRunReports`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requests: [
            { dateRanges, metrics: metrics.map((name) => ({ name })) },
            breakdown("date", "sessions", 28, true),
            breakdown("pagePath", "screenPageViews", 10),
            breakdown("sessionSourceMedium", "sessions", 10),
            {
              ...breakdown("eventName", "eventCount", 10),
              dimensionFilter: {
                filter: {
                  fieldName: "eventName",
                  inListFilter: {
                    values: ["view_item", "preview_start", "select_license", "add_to_cart", "begin_checkout", "add_payment_info"],
                  },
                },
              },
            },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!report.ok) throw new Error("GA4 report failed");
    const { reports } = await report.json();
    if (!Array.isArray(reports) || reports.length !== 5) {
      throw new Error("Incomplete GA4 reports");
    }
    const [data, trend, pages, sources, events] = reports;
    const values = data.rows?.[0]?.metricValues;
    const totals = values === undefined && !data.rowCount
      ? [0, 0, 0]
      : metrics.map((_, index) => Number(values?.[index]?.value));
    if (totals.some((value) => !Number.isSafeInteger(value) || value < 0)) {
      throw new Error("Invalid GA4 report");
    }
    const [activeUsers, sessions, pageViews] = totals;
    return reply({
      activeUsers,
      sessions,
      pageViews,
      trend: readBreakdown(trend),
      pages: readBreakdown(pages),
      sources: readBreakdown(sources),
      events: readBreakdown(events),
    });
  } catch {
    return reply({ error: "Google Analytics could not return a report." }, 502);
  }
}
