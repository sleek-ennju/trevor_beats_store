
export async function getUsdToNgnRate() {
  const response = await fetch(
    "https://open.er-api.com/v6/latest/USD",
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Could not fetch exchange rate");
  }

  const data = (await response.json()) as {
    rates?: {
      NGN?: number;
    };
  };

  if (!data.rates?.NGN) {
    throw new Error("NGN exchange rate unavailable");
  }

  return data.rates.NGN;
}