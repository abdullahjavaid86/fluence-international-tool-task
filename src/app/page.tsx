import { APP_NAME, APP_TAGLINE } from "@constants/app";

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-semibold">{APP_NAME}</h1>
      <p>{APP_TAGLINE}</p>
    </main>
  );
}
