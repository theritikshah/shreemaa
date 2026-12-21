"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Store,
  Users,
  Warehouse,
  BarChart3,
  Megaphone,
  Truck,
  Network,
  Handshake,
  Factory,
  ExternalLink,
} from "lucide-react";
import { SunStop } from "@/components/site/SunStop";
import { Counter } from "@/components/Counter";
import { FIGURES, PARTNER_ONBOARDING_URL, isSafeExternalUrl } from "@/config/site";
import { HeroTrafficBackground } from "@/components/hero-traffic/HeroTrafficBackground";
import { InfrastructureSection } from "@/components/home/InfrastructureSection";

const stats = [
  { icon: Store, figure: FIGURES.retailers, label: "Retailers" },
  { icon: Handshake, figure: FIGURES.distributors, label: "Distributors" },
  { icon: Factory, figure: FIGURES.manufacturers, label: "Manufacturers" },
];

const onboardingUrl = isSafeExternalUrl(PARTNER_ONBOARDING_URL) ? PARTNER_ONBOARDING_URL : "";

const capabilities = [
  {
    icon: Store,
    title: "Retail network management",
    body: "Retailer onboarding, engagement and relationships across every tier of the market.",
  },
  {
    icon: Users,
    title: "Distributor partnerships",
    body: "Qualifying and activating the right distributor partners for each region and category.",
  },
  {
    icon: Warehouse,
    title: "Owned warehousing",
    body: `${FIGURES.warehousingSqFt.prose} of company-operated storage built for throughput and fast dispatch.`,
  },
  {
    icon: Truck,
    title: "Field sales operations",
    body: "A trained ground force driving orders, shelf presence and on-the-counter execution.",
  },
  {
    icon: Megaphone,
    title: "Trade marketing",
    body: "In-store activations, scheme rollouts and visibility drives that move stock at the counter.",
  },
  {
    icon: BarChart3,
    title: "Secondary sales analytics",
    body: "Live visibility into what's selling, where and how fast, so decisions are never delayed.",
  },
];

export function DistributionView() {
  return (
    <>
      {/* HERO */}
      {/* Dark traffic field, matching the Marketplace Operations atmosphere. */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <HeroTrafficBackground
          config={{
            theme: "dark",
            foreground: "#ffffff",
            accent: "#fe0000",
            gridOpacity: 0.12,
            particleOpacity: 0.82,
            accentOpacity: 1,
            accentRatio: 0.25,
          }}
          copyScrim="left"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10 pt-28 pb-24 md:pt-36 md:pb-32">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/70 backdrop-blur">
              <Network className="h-3 w-3" /> Distribution Network
            </div>
            <h1 className="mt-6 text-[clamp(35px,8.7vw,64px)] md:text-[clamp(48px,6.975vw,108px)] font-bold tracking-[-0.025em] leading-[1.02]">
              India&apos;s leading
              <br />
              <span className="font-serif-display italic text-accent">
                distribution <SunStop>house</SunStop>
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 md:text-xl">
              {FIGURES.retailers.prose} retailers, {FIGURES.distributors.prose} distributor partners and a trained field
              force, working as one engine to put brands on every shelf that
              matters.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-white/90"
              >
                Talk to our distribution team{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {onboardingUrl && (
                <a
                  href={onboardingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Partner KYC / Onboarding <ExternalLink className="h-4 w-4" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white hover:text-ink"
              >
                See what we do
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="bg-surface-2 py-12 md:py-14">
        <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-5 px-6 lg:px-10">
          {stats.map((s, i) => (
            <li
              key={s.label}
              className={`flex items-center gap-3.5 text-lg md:text-xl text-ink-soft ${
                i > 0 ? "sm:border-l sm:border-ink/10 sm:pl-10" : ""
              }`}
            >
              <span className="flex h-11 w-11 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-brand/10 text-accent">
                <s.icon className="h-5 w-5 md:h-[22px] md:w-[22px]" strokeWidth={2} />
              </span>
              <span>
                <span className="font-semibold text-ink">
                  <Counter to={s.figure.to} suffix={s.figure.suffix} />
                </span>{" "}
                {s.label}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* CAPABILITIES */}
      <section id="capabilities" className="scroll-mt-24 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-7">
              <div className="text-xs uppercase tracking-[0.24em] text-accent font-semibold">
                What we do
              </div>
              <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
                The full distribution stack,{" "}
                <span className="font-serif-display italic text-accent">
                  operated in-house.
                </span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-ink-soft leading-relaxed">
              Every capability is operated by specialist teams with decades of
              category experience. From warehouse to counter, we own the chain.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line rounded-3xl overflow-hidden">
            {capabilities.map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: (i % 4) * 0.05 }}
                className="group relative bg-white p-7 hover:bg-surface-2 transition-colors min-h-[220px] flex flex-col"
              >
                <div className="h-10 w-10 rounded-xl bg-brand-gradient flex items-center justify-center text-white">
                  <c.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-6 text-lg font-semibold tracking-tight">
                  {c.title}
                </h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed">
                  {c.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* NETWORK REACH */}
      <section id="network-reach" className="scroll-mt-24 py-20 md:py-28 bg-ink text-white relative overflow-hidden">
        <div className="absolute -top-32 -left-20 h-[420px] w-[420px] rounded-full bg-brand/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-[0.24em] text-accent font-semibold">
              Network reach
            </div>
            <h2 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight">
              From metro to{" "}
              <span className="font-serif-display italic text-accent">
                micro-market.
              </span>
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur p-8">
              <h3 className="text-xl font-semibold tracking-tight">
                Tier-1 to tier-3 coverage
              </h3>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">
                Metros to deep tier-3 towns. Our field force and distributor
                partners ensure brands stay on shelf, no matter how remote the
                market.
              </p>
            </div>
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur p-8">
              <h3 className="text-xl font-semibold tracking-tight">
                Owned + partner infrastructure
              </h3>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">
                {FIGURES.warehousingSqFt.prose} of owned warehousing, complemented by partner
                facilities for fast, cost-efficient last-mile distribution
                across the country.
              </p>
            </div>
            <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur p-8">
              <h3 className="text-xl font-semibold tracking-tight">
                Sell-out and activation
              </h3>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">
                We don&apos;t stop at sell-in. From in-store demos to device
                activations, we make sure stock actually moves off the shelf
                and into the hands of real consumers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INFRASTRUCTURE */}
      <InfrastructureSection />
    </>
  );
}
