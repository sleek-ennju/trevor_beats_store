import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";

const requests = [
  {
    artist: "Michael Wise",
    type: "Tier 1 Campaign",
    image: "/essentials/testimonial-micheal.png",
  },
  {
    artist: "Summer Adams",
    type: "Tier 2 Campaign",
    image: "/essentials/testimonial-jayden.png",
  },
];

export function PromotionRequestsCard() {
  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">
            Promotion Requests
          </h2>
          <p className="mt-1 text-xs text-white/40">
            Latest campaign submissions
          </p>
        </div>

        <Link
          href="/admin/promotions"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary"
        >
          View
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-3">
        {requests.map((request) => (
          <article
            key={request.artist}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-4"
          >
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white/10">
              <Image
                src={request.image}
                alt={request.artist}
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-white">
                {request.artist}
              </h3>
              <p className="mt-1 truncate text-xs text-white/45">
                {request.type}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}