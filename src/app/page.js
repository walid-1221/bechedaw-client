import { Button } from "@heroui/react";

export default function Home() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-4xl font-bold">Assignment 10 Client</h1>
        <p className="max-w-xl text-zinc-600 dark:text-zinc-400">
          Next.js App Router with JavaScript, Tailwind CSS v4, and HeroUI.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 px-6 py-5 dark:border-zinc-800">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Server API base URL (from <code>NEXT_PUBLIC_API_URL</code>):
        </p>
        <code className="font-mono text-sm">{apiUrl}</code>
        <a
          href={`${apiUrl}/health`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm underline"
        >
          Open server health check
        </a>
      </div>

      <Button>HeroUI is working</Button>
    </main>
  );
}
