export function removeLocaleFromPath(pathname: string) {
  const cleanedPath = pathname.replace(
    /^\/(en|fr)(?=\/|$)/,
    ""
  );

  return cleanedPath || "/";
}