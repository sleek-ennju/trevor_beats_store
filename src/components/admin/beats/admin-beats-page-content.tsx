"use client";

import Image from "next/image";
import {
  Disc3,
  MoreVertical,
  Music2,
  PlayCircle,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";

const stats = [
  {
    label: "Total Sales",
    value: "142",
    icon: ShoppingCart,
  },
  {
    label: "Total Plays",
    value: "45.2k",
    icon: PlayCircle,
  },
  {
    label: "Licenses Sold",
    value: "82",
    icon: Disc3,
  },
];

const beats = [
  {
    title: "Dark Trap Beat",
    genre: "Afrobeat",
    bpm: 140,
    price: "$150.00",
    status: "Published",
    date: "May 24, 2026",
    image: "/essentials/category-trap.png",
  },
  {
    title: "Drill Street Anthem",
    genre: "Drill",
    bpm: 144,
    price: "$120.00",
    status: "Draft",
    date: "May 23, 2026",
    image: "/essentials/category-drill.png",
  },
  {
    title: "Afro Love Rhythm",
    genre: "Afro",
    bpm: 102,
    price: "$95.00",
    status: "Published",
    date: "May 22, 2026",
    image: "/essentials/category-afrobeat.png",
  },
  {
    title: "Midnight R&B",
    genre: "R&B",
    bpm: 88,
    price: "$110.00",
    status: "Published",
    date: "May 21, 2026",
    image: "/essentials/category-rnb.png",
  },
  {
    title: "Dancehall Heat",
    genre: "Dancehall",
    bpm: 116,
    price: "$130.00",
    status: "Draft",
    date: "May 20, 2026",
    image: "/essentials/category-dancehall.png",
  },
];

export function AdminBeatsPageContent() {
  return (
    <div className="space-y-6 pb-10">
      <section className="flex flex-col justify-between gap-5 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Beats Inventory
          </p>

          <h1 className="mt-3 font-heading text-3xl font-semibold text-white md:text-4xl">
            Beat Management
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-white/55">
            Manage your catalog, pricing, publishing status, and beat activity.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Upload New Beat
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="rounded-[1.5rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-white/45">
                    {stat.label}
                  </p>

                  <h2 className="mt-2 font-heading text-3xl font-semibold text-white">
                    {stat.value}
                  </h2>
                </div>

                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.045] backdrop-blur-xl">
        <div className="flex flex-col gap-4 border-b border-white/10 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-heading text-lg font-semibold text-white">
              Catalog
            </h2>

            <p className="mt-1 text-xs text-white/40">
              Showing 1 to {beats.length} of 142 beats
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />

              <input
                type="search"
                placeholder="Search beats..."
                className="h-11 w-full rounded-2xl border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-72"
              />
            </div>

            <button
              type="button"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/70 transition-colors hover:text-primary"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-[0.14em] text-white/35">
                <th className="px-5 py-4 font-medium">Beat Title</th>
                <th className="px-5 py-4 font-medium">Genre</th>
                <th className="px-5 py-4 font-medium">BPM</th>
                <th className="px-5 py-4 font-medium">Price / Lease</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Date Added</th>
                <th className="px-5 py-4 text-right font-medium">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/10">
              {beats.map((beat) => (
                <tr
                  key={`${beat.title}-${beat.date}`}
                  className="text-sm text-white/65"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white/10">
                        <Image
                          src={beat.image}
                          alt={beat.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>

                      <div>
                        <p className="font-semibold text-white">
                          {beat.title}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-white/35">
                          <Music2 className="h-3.5 w-3.5" />
                          Trevor Beats
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    {beat.genre}
                  </td>

                  <td className="px-5 py-4">
                    {beat.bpm}
                  </td>

                  <td className="px-5 py-4">
                    {beat.price}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold",
                        beat.status === "Published"
                          ? "bg-primary/10 text-primary"
                          : "bg-white/10 text-white/55"
                      )}
                    >
                      {beat.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-white/45">
                    {beat.date}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/60 transition-colors hover:text-primary"
                      aria-label={`Open actions for ${beat.title}`}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-4 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing 1 to {beats.length} of 142 beats
          </p>

          <div className="flex items-center gap-2">
            <span>Rows per page</span>

            <select className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-white outline-none">
              <option>5</option>
              <option>10</option>
              <option>20</option>
            </select>

            <span className="ml-2">
              Page 1 of 12
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}