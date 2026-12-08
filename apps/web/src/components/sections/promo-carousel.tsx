"use client";

import { useEffect, useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { categoryTone, type Keyed, type PromoCarouselSection } from "@kneaders/content";
import { Button } from "../ui/button";
import { Container } from "../ui/container";
import { Headline, headlineText } from "../ui/headline";
import { Photo } from "../ui/photo";
import { Section, type Surface } from "../ui/section";
import { Tag } from "../ui/tag";

/**
 * Home hero — one full-bleed photograph per slide, with the tag, headline,
 * copy and button in white on a dark scrim down the left. With several slides it
 * cross-fades between them; the slides share one grid cell, so the hero keeps
 * the height of its tallest slide and nothing below it moves. On phones the
 * photo sits above the text, which stays on the dark ground.
 *
 * The tag and button take the color of the slide's menu category.
 */
export function PromoCarousel({
  slides,
  intervalSeconds = 6.5,
  surface,
}: Keyed<PromoCarouselSection> & { surface?: Surface }) {
  const [i, setI] = useState(0);
  const count = slides?.length ?? 0;
  // WCAG 2.2.2: auto-rotation stops while the pointer or keyboard focus is inside,
  // and never starts for people who prefer reduced motion.
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduceMotion(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;
    const t = setInterval(() => setI((x) => (x + 1) % count), intervalSeconds * 1000);
    return () => clearInterval(t);
  }, [count, intervalSeconds, paused, reduceMotion]);

  if (!count) return null;
  const current = i % count;
  const fade = "transition-[opacity,visibility] duration-700 ease-out";

  return (
    <Section
      block="promoCarousel"
      surface={surface}
      size="none"
      // Dark ground: the focus ring turns white here, since brick red is under 3:1 on it.
      className="overflow-hidden bg-k-ink! [&_:focus-visible]:outline-white"
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* The photographs: a 3:2 strip on phones, the whole hero from 768px. */}
      <div className="relative max-md:aspect-[3/2] md:absolute md:inset-0">
        {slides.map((s, j) => (
          <div
            key={s._key}
            aria-hidden={j !== current}
            className={`absolute inset-0 ${fade} ${j === current ? "visible opacity-100" : "invisible opacity-0"}`}
          >
            <Photo
              media={s.image}
              alt={s.image?.alt || headlineText(s.headline)}
              eager={j === 0}
              sizes="100vw"
              className="aspect-auto! h-full rounded-none!"
            />
          </div>
        ))}
        {/* Dark scrim: nearly solid behind the text, clear by the middle of the photo. */}
        <div
          aria-hidden
          className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(35_31_32/0.94)_0%,rgb(35_31_32/0.9)_30%,rgb(35_31_32/0.7)_44%,rgb(35_31_32/0)_64%)] md:block"
        />
      </div>
      <Container className="relative flex items-center py-12 md:min-h-[clamp(460px,52vw,880px)] md:py-20">
        <div className="reveal-now w-full md:max-w-[38%] lg:max-w-[440px]">
          <div className="grid" aria-live={paused || reduceMotion ? "polite" : "off"}>
            {slides.map((s, j) => {
              const active = j === current;
              // One <h1> per page: only the slide on show carries it.
              const Title = active ? "h1" : "p";
              const tone = categoryTone(s.category);
              return (
                <div
                  key={s._key}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${j + 1} of ${count}`}
                  inert={!active}
                  className={`col-start-1 row-start-1 flex flex-col items-start ${fade} ${
                    active ? "visible opacity-100" : "invisible opacity-0"
                  }`}
                >
                  {s.eyebrow && (
                    <Tag tone={tone} className="mb-6">
                      {s.eyebrow}
                    </Tag>
                  )}
                  <Title className="type-h1 text-white!">
                    <Headline headline={s.headline} />
                  </Title>
                  {s.body && <p className="type-lede mt-8 text-white!">{s.body}</p>}
                  {s.cta && (
                    <Button href={s.cta.href} tone={tone} className="mt-8">
                      {s.cta.label}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
          {count > 1 && (
            <div role="group" aria-label="Choose slide" className="mt-7 -ml-2 flex">
              {slides.map((x, j) => (
                <AriaButton
                  key={x._key}
                  onPress={() => setI(j)}
                  aria-label={`Slide ${j + 1} of ${count}`}
                  aria-current={j === current ? "true" : undefined}
                  className="group/dot flex size-6 cursor-pointer items-center justify-center"
                >
                  <span
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                      j === current ? "w-5 bg-white" : "w-1.5 bg-white/65 group-hover/dot:bg-white"
                    }`}
                  />
                </AriaButton>
              ))}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
