import { COPY } from "@constants/copy";
import { Hero } from "@/components/organisms/Hero";
import { PublicToolList } from "@/components/organisms/PublicToolList";

export default function Home() {
  return (
    <>
      <Hero />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <h2 className="mb-6 font-display text-2xl font-bold">{COPY.publicListTitle}</h2>
        <PublicToolList />
      </main>
    </>
  );
}
