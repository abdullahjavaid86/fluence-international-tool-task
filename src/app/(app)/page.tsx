import { Hero } from "@/components/organisms/Hero";
import { PublicToolList } from "@/components/organisms/PublicToolList";

export default function Home() {
  return (
    <>
      <Hero />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <PublicToolList />
      </main>
    </>
  );
}
