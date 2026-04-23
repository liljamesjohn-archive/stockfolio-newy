import { Button } from "@repo/design-system/button";
import { createClient } from "@repo/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims.email as string | undefined;

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        <span className="fade-in slide-in-from-bottom-1 mb-6 inline-flex animate-in items-center gap-2 rounded-full border border-border bg-muted/40 px-3 py-1 font-mono text-muted-foreground text-xs uppercase tracking-widest duration-500">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          Coming soon
        </span>

        <h1 className="fade-in slide-in-from-bottom-2 animate-in text-balance font-semibold text-4xl tracking-tight delay-100 duration-500 sm:text-5xl">
          Stockfolio
        </h1>

        <p className="fade-in slide-in-from-bottom-2 mt-5 max-w-md animate-in text-pretty text-base text-muted-foreground delay-200 duration-500 sm:text-lg">
          A calm, modern way to track your portfolio. We&apos;re putting the
          finishing touches on something good.
        </p>

        <Button
          className="fade-in slide-in-from-bottom-2 mt-10 animate-in transition-[scale,background-color] delay-300 duration-500 active:scale-[0.96]"
          size="lg"
        >
          Notify me
        </Button>
      </div>

      <p className="fade-in mt-16 animate-in text-muted-foreground text-sm delay-400 duration-500">
        {email ? (
          <>
            Signed in as{" "}
            <span className="font-medium text-foreground">{email}</span>
          </>
        ) : (
          "Guest"
        )}
      </p>

      <footer className="fade-in mt-8 animate-in text-muted-foreground text-xs tabular-nums delay-500 duration-700">
        © {new Date().getFullYear()} Stockfolio
      </footer>
    </main>
  );
}
