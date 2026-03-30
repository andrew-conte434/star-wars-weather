import { SearchForm } from "@/components/SearchForm";

export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen gap-8 px-4">
      <div className="text-center space-y-2">
        <h1 className="text-5xl font-bold tracking-tight text-sw-gold">
          StarCast
        </h1>
        <p className="text-gray-400 text-lg">
          Which Star Wars planet matches your weather?
        </p>
      </div>
      <SearchForm />
    </main>
  );
}
