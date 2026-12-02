"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { Show, SignInButton } from "@clerk/nextjs";
import { api } from "@convex/_generated/api";
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE } from "@constants/app";
import { COPY } from "@constants/copy";
import { PAGES } from "@constants/nav";
import { Button } from "../atoms/Button";
import { Stars } from "../atoms/Stars";

export const Hero = () => {
  const platform = useQuery(api.reviews.platformSummary);
  return (
    <section className="pegboard border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:py-24">
        <p className="font-display text-lg font-bold">{APP_NAME}</p>
        <h1 className="max-w-3xl font-display text-5xl leading-[1.02] font-extrabold tracking-tight sm:text-7xl">
          {APP_TAGLINE}
        </h1>
        <p className="max-w-xl text-lg text-ink-soft">{APP_DESCRIPTION}</p>
        {platform?.average != null && (
          <p className="flex items-center gap-2 text-sm">
            <Stars value={platform.average} />
            {COPY.platformRating(platform.average, platform.count)}
          </p>
        )}
        <div>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button variant="accent" className="px-6 py-3 text-base">
                {COPY.signInCta}
              </Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link
              href={PAGES.tools}
              className="inline-block rounded-md bg-hazard px-6 py-3 font-semibold"
            >
              {COPY.browseCta}
            </Link>
          </Show>
        </div>
      </div>
    </section>
  );
};
