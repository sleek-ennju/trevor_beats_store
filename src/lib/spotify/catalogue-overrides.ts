export type CatalogueCreditOverride = {
  roles?: string[];
  featured?: boolean;
  priority?: number;
  achievement?: string;
  behindTheRecord?: string;
  collaborators?: string[];
};

/**
 * Spotify supplies release metadata, but it does not verify Trevor's exact
 * contribution. Add reviewed credits here using the Spotify track ID.
 */
export const catalogueCreditOverrides: Record<
  string,
  CatalogueCreditOverride
> = {};
