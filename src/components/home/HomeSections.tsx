"use client";

import React from "react";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/lib/api";
import NewsletterForm from "@/components/home/NewsletterForm";
import ScrollReveal from "@/components/common/ScrollReveal";
import { useLanguage } from "@/lib/LanguageContext";
import ScrollChoreography from "@/components/common/ScrollChoreography";
import CleanLabelBadges from "@/components/home/CleanLabelBadges";
import PaperEdge from "@/components/art/PaperEdge";
import BotanicalArt, { type Specimen } from "@/components/art/BotanicalArt";
import { COMPARED_MIXES, MIXES } from "@/lib/productIngredients";

// Service promises: kept, but as one quiet line under the clean-label seals
// rather than competing with them.
const SERVICE_NOTES = [
  "₹50 off delivery on orders above ₹500",
  "Secure payment with PhonePe and PayU",
  "Eco-friendly packaging",
  "WhatsApp support, Mon–Sat 9am–7pm",
];

export function TrustBadgesSection() {
  return (
    <section className="relative py-10 md:py-12 px-4 sm:px-6 lg:px-8" style={{ background: "var(--ragi)" }}>
      <PaperEdge color="var(--ragi)" seed={11} />
      <div className="max-w-5xl mx-auto">
        <CleanLabelBadges tone="dark" />
        <ul
          className="mt-9 pt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm"
          style={{ borderTop: "1px solid rgba(239,230,210,0.16)", color: "rgba(239,230,210,0.78)" }}
        >
          {SERVICE_NOTES.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function FeaturedProductsSection({ products }: { products: any[] }) {
  const { t } = useLanguage();
  return (
    <section id="featured" className="relative py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--bg)" }}>
      <PaperEdge color="var(--bg)" kind="wave" seed={23} />
      <div className="max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-14 gap-4">
        <div>
          <span className="section-label">{t("home.bestsellers")}</span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mt-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
            {t("home.featured")}
          </h2>
        </div>
        <Link href="/shop" className="hit-44 text-sm font-bold flex items-center gap-1.5 hover:underline" style={{ color: "var(--brand-brown)" }}>
          {t("home.viewall")}
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-3xl" style={{ background: "var(--surface-2)", borderColor: "var(--border)" }}>
          <div className="text-5xl mb-4">🌾</div>
          <h3 className="text-lg font-bold" style={{ color: "var(--brand-brown)" }}>Fresh Batch Coming Soon</h3>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Our artisan kitchen is preparing the next batch. Check back shortly!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* One card per product; pack sizes are picked on the card. */}
          {products.map((product, i) => (
            <ScrollReveal key={product._id} className="h-full" threshold={0.05} style={{ transitionDelay: `${Math.min(i, 4) * 60}ms` }}>
              <ProductCard product={product} />
            </ScrollReveal>
          ))}
        </div>
      )}
      </div>
    </section>
  );
}

// Ordered by specificity (most specific first) so we match correctly
const CATEGORY_EMOJI_MAP: Array<{ keys: string[]; emoji: string }> = [
  { keys: ["traditional", "pickle", "preserve", "murabba"],   emoji: "🏺" },
  { keys: ["spice", "masala", "powder", "chili", "chilli"],   emoji: "🌶️" },
  { keys: ["skincare", "skin", "beauty", "ubtan", "face"],     emoji: "🌸" },
  { keys: ["snack", "snacks", "cracker", "nuts", "bites"],    emoji: "🥜" },
  { keys: ["tea", "herbal", "kadha", "infusion"],              emoji: "🍃" },
  { keys: ["health", "nutri", "protein", "mix", "supplement"],emoji: "💊" },
  { keys: ["seed", "seeds"],                                   emoji: "🌻" },
  { keys: ["ragi", "millet", "grain", "flour"],                emoji: "🌾" },
  { keys: ["honey", "sweet", "jaggery"],                       emoji: "🍯" },
  { keys: ["oil", "ghee", "butter"],                           emoji: "🫙" },
];

function getCatEmoji(name: string) {
  const lower = name.toLowerCase();
  for (const { keys, emoji } of CATEGORY_EMOJI_MAP) {
    if (keys.some((k) => lower.includes(k))) return emoji;
  }
  return "🌾";
}

export function CategoriesSection({ categories }: { categories: any[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="relative py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--brand-cream)" }}>
      <PaperEdge color="var(--brand-cream)" seed={31} />
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <span className="section-label">Browse by Type</span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mt-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
            Shop by Category
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat._id}
              href={`/shop?category=${cat._id}`}
              className="group flex flex-col items-center gap-4 p-6 sm:p-8 text-center transition-all hover:-translate-y-1"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)" }}
            >
              <div aria-hidden="true" className="w-16 h-16 flex items-center justify-center text-3xl shadow-sm transition-all group-hover:scale-110 mb-1" style={{ background: "var(--surface-2)", borderRadius: "var(--radius-lg)" }}>
                {getCatEmoji(cat.cName)}
              </div>
              <div className="space-y-1.5">
                <h3 className="font-bold text-lg leading-tight" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
                  {cat.cName}
                </h3>
                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "var(--text-muted)" }}>{cat.cDescription}</p>
              </div>
              <span className="text-sm font-semibold mt-auto pt-2" style={{ color: "var(--brand-brown)" }}>Explore collection</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const WHY_US = [
  { icon: "🌾", title: "No Added Sugar", desc: "Sweetness comes only from dates and whole fruits.", color: "var(--color-sage)" },
  { icon: "🧪", title: "Preservative Free", desc: "Crafted fresh in small batches with zero artificial preservatives.", color: "var(--color-terracotta)" },
  { icon: "🏡", title: "Homemade Quality", desc: "Every product is handcrafted with the same care as a home kitchen.", color: "var(--color-walnut)" },
  { icon: "📦", title: "Micro Batches", desc: "Small-run production ensures absolute freshness and integrity.", color: "var(--color-terracotta)" },
  { icon: "🌿", title: "Karnataka Heritage", desc: "Recipes rooted in traditional Karnataka nutrition wisdom.", color: "var(--color-sage)" },
  { icon: "🚚", title: "Pan-India Delivery", desc: "Carefully packed and shipped fresh across India.", color: "var(--color-walnut)" },
];

export function WhyUsSection() {
  return (
    <section id="values" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--bg-warm)" }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">Why Families Trust Us</span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mt-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--espresso)" }}>
            Why Choose Roshini's?
          </h2>
        </div>
        {/* auto-rows-fr makes all cards the same height in each row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8" style={{ gridAutoRows: "1fr" }}>
          {WHY_US.map((item) => (
            <div
              key={item.title}
              className="flex flex-col p-6 sm:p-8 group hover:-translate-y-1 transition-all"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div
                className="w-14 h-14 flex items-center justify-center text-3xl mb-5 flex-shrink-0"
                style={{ background: `${item.color}18`, border: `1px solid ${item.color}30`, borderRadius: "var(--radius-md)" }}
              >
                {item.icon}
              </div>
              <h3 className="font-bold text-lg mb-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--espresso)" }}>
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed mt-auto" style={{ color: "var(--text-muted)" }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const BRAND_STORY_BEATS: { art: Specimen; title: string; body: string }[] = [
  {
    art: "amla",
    title: "Thoughtfully Selected",
    body: "Natural ingredients, sourced locally — millets, nuts, seeds and dry fruits chosen the way you'd choose them yourself at the market, not off a factory spec sheet.",
  },
  {
    art: "cocoa",
    title: "Made for Everyday Life",
    body: "Home-kitchen quality, made for daily use by every age — a spoonful in milk, a bowl at breakfast, no special occasion required.",
  },
  {
    art: "turmeric",
    title: "Handmade in Small Batches",
    body: "Traditional recipes, generational wisdom — from our Nutrimix Superfood Health Mix and Bananthi Maddu to Pure Honey and Seeds Power Pack, each product is handmade with love, care, authenticity and purity.",
  },
];

export function BrandStorySection() {
  return (
    <ScrollChoreography
      as="section"
      id="brand-story"
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-8"
      style={{ background: "var(--ragi)" }}
    >
      <PaperEdge color="var(--ragi)" seed={43} />
      <div className="relative max-w-5xl mx-auto">
        <BotanicalArt name="ragi" tone="dark" className="mb-8 h-52 w-auto md:absolute md:-right-4 md:-top-12 md:mb-0 md:h-[27rem] lg:-right-20" />
        <div data-reveal-group className="md:max-w-[62%]">
          <span data-reveal className="section-label" style={{ color: "var(--turmeric)" }}>Our story</span>
          <h2
            data-reveal
            className="display-heading mt-2 mb-8 max-w-3xl"
            style={{ color: "var(--parchment)", fontSize: "clamp(2.25rem, 4vw + 1rem, 4rem)" }}
          >
            From our home kitchen in Karnataka to yours
          </h2>
          <p data-reveal className="text-lg sm:text-xl leading-relaxed max-w-2xl" style={{ color: "rgba(239,230,210,0.85)" }}>
            Roshini&rsquo;s Home Products is a women-led, family-run kitchen making natural, preservative-free food from India&rsquo;s everyday traditions, not lab-formulated health products.
          </p>
        </div>

        <ol data-reveal-group className="mt-16 md:mt-20 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {BRAND_STORY_BEATS.map((beat) => (
            <li
              key={beat.title}
              data-reveal
              className="flex flex-col"
            >
              <BotanicalArt name={beat.art} tone="dark" className="mb-5 h-44 w-auto self-start" />
              <h3 className="text-xl md:text-2xl mb-3" style={{ color: "var(--parchment)" }}>
                {beat.title}
              </h3>
              <p className="text-base leading-relaxed" style={{ color: "rgba(239,230,210,0.78)" }}>
                {beat.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-16 md:mt-20">
          <Link
            href="/shop"
            className="inline-flex items-center px-8 py-3.5 text-base font-semibold rounded-xl transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            style={{ background: "var(--turmeric)", color: "var(--ragi)" }}
          >
            Explore our products
          </Link>
        </div>
      </div>
    </ScrollChoreography>
  );
}

export function MixComparisonSection({ products }: { products: Pick<Product, "_id" | "pName" | "slug">[] }) {
  const mixes = COMPARED_MIXES.map((k) => MIXES.find((m) => m.key === k)!);
  const href = (re: RegExp) => {
    const p = products.find((x) => re.test(x.pName));
    return p ? `/product/${p.slug || p._id}` : null;
  };
  const rows: { label: string; value: (m: (typeof mixes)[number]) => React.ReactNode }[] = [
    { label: "Taste", value: (m) => m.taste },
    { label: "Key superfoods", value: (m) => m.starIngredients },
    { label: "Ideal age / goal", value: (m) => m.idealFor },
    { label: "Added sugar", value: () => "None" },
    { label: "Allergens", value: (m) => m.allergens ?? "Check the pack label" },
  ];

  return (
    <ScrollChoreography as="section" id="compare-mixes" className="relative py-20 md:py-28 px-4 sm:px-6 lg:px-8" style={{ background: "var(--parchment)" }}>
      <PaperEdge color="var(--parchment)" kind="wave" seed={59} />
      <div className="max-w-6xl mx-auto">
        <div data-reveal-group className="max-w-2xl">
          <span data-reveal className="section-label">Choosing a mix</span>
          <h2 data-reveal className="mt-1" style={{ fontSize: "clamp(2rem, 2.5vw + 1.25rem, 3.25rem)", color: "var(--ragi)" }}>
            Which mix is right for you?
          </h2>
        </div>

        {/* Wide screens: one comparison table. */}
        <table data-reveal-group className="hidden md:table mt-12 w-full table-fixed border-collapse text-left">
          <thead>
            <tr>
              <th className="w-[18%]" scope="col"><span className="sr-only">Compare</span></th>
              {mixes.map((m) => {
                const link = href(m.match);
                return (
                  <th key={m.key} data-reveal scope="col" className="pb-5 pr-6 align-bottom font-normal">
                    <span className="block font-serif text-2xl" style={{ color: "var(--ragi)" }}>{m.name}</span>
                    {link ? (
                      <Link href={link} className="mt-1 inline-block text-sm font-semibold hit-44 link-underline" style={{ color: "var(--curry-leaf)" }}>
                        Shop {m.name}
                      </Link>
                    ) : (
                      <span className="mt-1 inline-block text-sm" style={{ color: "var(--text-muted)" }}>Coming to the shop soon</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} data-reveal style={{ borderTop: "1px solid var(--border)" }}>
                <th scope="row" className="py-5 pr-6 align-top text-sm font-semibold" style={{ color: "var(--text-muted)" }}>{r.label}</th>
                {mixes.map((m) => (
                  <td key={m.key} className="py-5 pr-6 align-top text-base leading-relaxed" style={{ color: "var(--text)" }}>{r.value(m)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Phones: one block per mix, so nothing scrolls sideways. */}
        <div data-reveal-group className="md:hidden mt-10 space-y-10">
          {mixes.map((m) => {
            const link = href(m.match);
            return (
              <div key={m.key} data-reveal className="pt-5" style={{ borderTop: "1px solid var(--border)" }}>
                <h3 className="font-serif text-2xl" style={{ color: "var(--ragi)" }}>{m.name}</h3>
                <dl className="mt-3 space-y-2.5">
                  {rows.map((r) => (
                    <div key={r.label}>
                      <dt className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>{r.label}</dt>
                      <dd className="text-base leading-relaxed" style={{ color: "var(--text)" }}>{r.value(m)}</dd>
                    </div>
                  ))}
                </dl>
                {link ? (
                  <Link href={link} className="mt-3 inline-block text-base font-semibold hit-44 link-underline" style={{ color: "var(--curry-leaf)" }}>
                    Shop {m.name}
                  </Link>
                ) : (
                  <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>Coming to the shop soon</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </ScrollChoreography>
  );
}

export function AchievementsSection({ achievements }: { achievements: any[] }) {
  const awards = achievements.filter(a => a.type === "Award" || a.type === "Certification" || a.type === "Media");
  const stats = achievements.filter(a => a.type === "Statistic");

  return (
    <ScrollChoreography as="section" className="relative py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--bg)" }}>
      <PaperEdge color="var(--bg)" seed={67} />
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">National acclaim</span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mt-2 leading-tight" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
            Award-winning nutrition, trusted by families across India
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-sm md:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Roshini's NutriMix combines traditional wisdom with modern nutrition, earning national recognition and the trust of health-conscious families across India.
          </p>
        </div>

        {awards.length > 0 && (
          <div data-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-16">
            {awards.map((award) => (
              <div
                key={award._id}
                data-reveal
                className="p-6 sm:p-8 flex flex-col items-center text-center gap-2"
                style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)" }}
              >
                <div className="text-4xl mb-3">{award.icon}</div>
                <h3 className="font-bold text-lg leading-tight" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
                  {award.title}
                </h3>
                <p className="text-xs font-bold" style={{ color: "var(--spice-red)" }}>{award.subtitle}</p>
                {award.description && (
                  <p className="text-xs mt-2 leading-relaxed opacity-85" style={{ color: "var(--text-muted)" }}>{award.description}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {stats.length > 0 && (
          <div className="py-12 px-6 mb-16" style={{ background: "var(--ragi)", borderRadius: "var(--radius-xl)" }}>
            <div data-reveal-group className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat) => (
                <div key={stat._id} data-reveal className="text-center px-4 flex flex-col items-center gap-1">
                  <span className="text-3xl mb-2">{stat.icon}</span>
                  <div className="tabular text-3xl md:text-4xl lg:text-5xl mb-1 font-serif" style={{ color: "var(--turmeric)" }}>
                    <span data-count>{stat.value || stat.title}</span>
                  </div>
                  <div className="text-sm font-medium" style={{ color: "rgba(239,230,210,0.85)" }}>
                    {stat.value ? stat.title : stat.subtitle}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recognition Statement */}
        <div className="max-w-3xl mx-auto text-center space-y-6 p-8 md:p-12" style={{ background: "var(--surface-2)", border: "1px dashed var(--border)", borderRadius: "var(--radius-xl)" }}>
          <h3 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
            Recognized for Innovation. Trusted for Results.
          </h3>
          <p className="text-sm md:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Roshini's NutriMix was recognized as an <strong style={{ color: "var(--brand-brown)" }}>Innovative Product at National Saras Mela 2024</strong> and later honored as <strong style={{ color: "var(--brand-brown)" }}>Best Product at National Saras Mela 2024-25</strong> for its quality, nutritional value, and consumer acceptance.
          </p>
          <p className="text-sm md:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Representing Karnataka at prestigious national exhibitions, Roshini's NutriMix showcases the potential of women-led entrepreneurship, traditional nutrition, and millet-based wellness solutions. Today, the product continues to earn the trust of families seeking natural, wholesome, and preservative-free nutrition.
          </p>
        </div>
      </div>
    </ScrollChoreography>
  );
}

const TESTIMONIALS = [
  { name: "Priya Sharma", location: "Bengaluru", text: "The health mix is absolutely fantastic — my kids love it! No added sugar and I can actually taste the quality of real ingredients.", rating: 5, avatar: "P" },
  { name: "Anitha Rao", location: "Mysuru", text: "Finally a homemade brand that delivers what it promises. The turmeric latte mix is pure gold.", rating: 5, avatar: "A" },
  { name: "Deepak Nair", location: "Chennai", text: "Roshini's ragi malt has replaced my morning oats entirely. Rich taste, filling, and I feel genuinely energised.", rating: 5, avatar: "D" },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8" style={{ background: "var(--brand-cream)" }}>
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <span className="section-label">Real Customers, Real Stories</span>
          <h2 className="display-heading mt-3 mb-14 md:mb-20" style={{ fontSize: "clamp(2rem, 3.5vw + 1rem, 3.5rem)", color: "var(--brand-brown)" }}>
            What Families Are Saying
          </h2>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
          {TESTIMONIALS.map((t, i) => (
            <ScrollReveal
              key={t.name}
              className="pt-6 flex flex-col gap-4"
              style={{ borderTop: "2px solid var(--brand-brown)", transitionDelay: `${i * 80}ms` }}
            >
              <div className="flex gap-1" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <span key={idx} aria-hidden="true" style={{ color: "var(--brand-brown)" }}>★</span>
                ))}
              </div>
              <p
                className="text-lg md:text-xl leading-snug"
                style={{ fontFamily: "var(--font-serif)", color: "var(--text)" }}
              >
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="mt-auto pt-2">
                <div className="font-bold text-sm" style={{ color: "var(--brand-brown)" }}>{t.name}</div>
                <div className="text-xs site-muted">{t.location}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8" style={{ background: "var(--bg)" }}>
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <span className="section-label">Stay Connected</span>
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
          Get Nutrition Tips & Exclusive Offers
        </h2>
        <p className="text-sm md:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Join 500+ families who receive weekly wellness tips, new product launches and exclusive member discounts.
        </p>
        <NewsletterForm />
        <p className="text-[11px]" style={{ color: "var(--text-light)" }}>No spam. Unsubscribe anytime. We respect your privacy.</p>
      </div>
    </section>
  );
}

export function HealthHubSection({ vlogs }: { vlogs: any[] }) {
  if (!vlogs || vlogs.length === 0) return null;

  // 1. Featured Blog
  const featuredBlog = vlogs.find(v => v.featured) || vlogs[0];

  // 2. Latest Blogs (exclude featured)
  const latestBlogs = vlogs.filter(v => v._id !== featuredBlog._id).slice(0, 3);

  // 3. Recipe of the Week
  const recipeOfTheWeek = vlogs.find(v => 
    v.vCategory?.cName?.toLowerCase() === "recipes" || 
    v.vTags?.some((t: any) => t.name?.toLowerCase() === "recipes")
  );

  // 4. Health Tip of the Week
  const healthTipOfTheWeek = vlogs.find(v => 
    v.vCategory?.cName?.toLowerCase() === "health tips" || 
    v.vTags?.some((t: any) => t.name?.toLowerCase() === "health tips")
  );

  // 5. Trending Blogs (sorted by viewCount desc)
  const trendingBlogs = [...vlogs].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 3);

  const getBlogImageUrl = (v: any) => {
    return v.thumbnail
      ? v.thumbnail.startsWith("http")
        ? v.thumbnail
        : `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api$/, "") || "http://localhost:8000"}/uploads/vlogs/${v.thumbnail}`
      : null;
  };

  return (
    <section className="py-16 md:py-20 px-4 sm:px-6 w-full max-w-7xl mx-auto" style={{ background: "var(--bg)" }}>
      <div className="text-center mb-16">
        <span className="section-label" style={{ color: "var(--brand-brown)" }}>Roshini Wellness Hub</span>
        <h2 className="text-3xl md:text-4xl font-bold mt-1" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
          Health Tips, Recipes & Guides
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Featured Blog & Latest */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--spice-red)" }} /> Featured Article
            </h3>
            <div className="group overflow-hidden transition-all" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}>
              {getBlogImageUrl(featuredBlog) ? (
                <div className="relative h-64 md:h-80 w-full overflow-hidden">
                  <img src={getBlogImageUrl(featuredBlog) || ""} alt={featuredBlog.title} className="object-cover h-full w-full group-hover:scale-105 transition-all duration-300" />
                </div>
              ) : null}
              <div className="p-6 space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--spice-red)" }}>{featuredBlog.vCategory?.cName || "Wellness"}</span>
                <h4 className="text-xl md:text-2xl font-bold transition-colors" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
                  <Link href={`/blogs/${featuredBlog.slug}`}>{featuredBlog.title}</Link>
                </h4>
                <p className="text-sm line-clamp-3" style={{ color: "var(--text-muted)" }}>{featuredBlog.excerpt}</p>
                <div className="flex items-center gap-4 text-xs pt-2" style={{ color: "var(--text-muted)" }}>
                  <span>{new Date(featuredBlog.publishDate || featuredBlog.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</span>
                  <span>•</span>
                  <span>{featuredBlog.readingTime || 1} min read</span>
                </div>
              </div>
            </div>
          </div>

          {/* Latest Blogs List */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--spice-red)" }} /> Latest Blogs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {latestBlogs.map((blog) => (
                <div key={blog._id} className="group flex flex-col p-4 hover:-translate-y-1 transition-all" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", background: "var(--surface)" }}>
                  {getBlogImageUrl(blog) ? (
                    <img src={getBlogImageUrl(blog) || ""} alt={blog.title} className="h-32 w-full object-cover mb-3" style={{ borderRadius: "var(--radius-md)" }} />
                  ) : null}
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--spice-red)" }}>{blog.vCategory?.cName}</span>
                  <h4 className="font-bold text-sm line-clamp-2 mt-1" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
                    <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
                  </h4>
                  <span className="text-[10px] mt-auto pt-2" style={{ color: "var(--text-muted)" }}>{blog.readingTime || 1} min read</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Weekly Highlights & Trending */}
        <div className="space-y-8">
          {/* Highlights */}
          <div className="p-6 space-y-6" style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)" }}>
            <h3 className="text-lg font-bold pb-2 flex items-center gap-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)", borderBottom: "1px solid var(--border)" }}>
              🎯 Weekly Highlights
            </h3>

            {healthTipOfTheWeek && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" style={{ background: "var(--success-light)", color: "var(--success)" }}>Health Tip of the Week</span>
                <h4 className="font-bold text-sm" style={{ color: "var(--brand-brown)" }}><Link href={`/blogs/${healthTipOfTheWeek.slug}`}>{healthTipOfTheWeek.title}</Link></h4>
                <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>{healthTipOfTheWeek.excerpt}</p>
              </div>
            )}

            {recipeOfTheWeek && (
              <div className="space-y-2 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>Recipe of the Week</span>
                <h4 className="font-bold text-sm" style={{ color: "var(--brand-brown)" }}><Link href={`/blogs/${recipeOfTheWeek.slug}`}>{recipeOfTheWeek.title}</Link></h4>
                <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>{recipeOfTheWeek.excerpt}</p>
              </div>
            )}
          </div>

          {/* Trending Articles */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
              <span className="w-2 h-2 rounded-full" style={{ background: "var(--spice-red)" }} /> Trending Articles
            </h3>
            <div style={{ borderColor: "var(--border)" }}>
              {trendingBlogs.map((blog, idx) => (
                <div key={blog._id} className="py-3 flex items-start gap-4 group" style={{ borderBottom: "1px solid var(--border)" }}>
                  <span className="text-2xl font-bold" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--border)" }}>0{idx + 1}</span>
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "var(--spice-red)" }}>{blog.vCategory?.cName}</span>
                    <h4 className="font-bold text-sm" style={{ fontFamily: "var(--font-serif, 'Fraunces', Georgia, serif)", color: "var(--brand-brown)" }}>
                      <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
                    </h4>
                    <span className="text-[10px] block" style={{ color: "var(--text-muted)" }}>{blog.viewCount} views</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
