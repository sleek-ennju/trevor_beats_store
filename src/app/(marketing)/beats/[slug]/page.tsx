import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BeatDetailsContent } from "@/components/beats/beat-details-content";
import {
  getBeatBySlugFromApi,
  getRelatedBeatsFromApi,
} from "@/lib/api/beats-api";

type BeatDetailsPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: BeatDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const beat = await getBeatBySlugFromApi(slug);

    const title = `${beat.title} | Trevor Beats`;
    const description =
      beat.description ||
      `Preview ${beat.title}, a ${beat.genre} beat by Trevor Beats. Explore BPM, key, mood, pricing, and license options.`;

    return {
      title,
      description,
      alternates: {
        canonical: `/beats/${beat.slug}`,
      },
      openGraph: {
        title,
        description,
        url: `/beats/${beat.slug}`,
        siteName: "Trevor Beats",
        type: "website",
        images: [
          {
            url: beat.image,
            width: 1200,
            height: 630,
            alt: `${beat.title} artwork`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [beat.image],
      },
    };
  } catch {
    return {
      title: "Beat Not Found | Trevor Beats",
      description: "This beat could not be found or may no longer be available.",
      alternates: {
        canonical: `/beats/${slug}`,
      },
    };
  }
}

export default async function BeatDetailsPage({
  params,
}: BeatDetailsPageProps) {
  const { slug } = await params;

  let beat;
  let relatedBeats;

  try {
    beat = await getBeatBySlugFromApi(slug);

    relatedBeats = await getRelatedBeatsFromApi({
      currentBeat: beat,
      limit: 4,
    });
  } catch {
    notFound();
  }

  return (
    <BeatDetailsContent
      beat={beat}
      relatedBeats={relatedBeats}
    />
  );
}