import type { Metadata } from "next";
import { BeatDetailsContent } from "@/components/beats/beat-details-content";

type BeatDetailsPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: BeatDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;

  const readableTitle = slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    title: `${readableTitle} | Trevor Beats`,
    description:
      "Preview this beat, explore pricing and license options, and find the right fit for your next release.",
    alternates: {
      canonical: `/beats/${slug}`,
    },
    openGraph: {
      title: `${readableTitle} | Trevor Beats`,
      description:
        "Preview this beat, explore pricing and license options, and find the right fit for your next release.",
      url: `/beats/${slug}`,
      siteName: "Trevor Beats",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${readableTitle} | Trevor Beats`,
      description:
        "Preview this beat, explore pricing and license options, and find the right fit for your next release.",
    },
  };
}

export default async function BeatDetailsPage({
  params,
}: BeatDetailsPageProps) {
  const { slug } = await params;

  return <BeatDetailsContent slug={slug} />;
}