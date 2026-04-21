import { createClient } from "@repo/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const user = await supabase.auth.getUser();

  return (
    <main>
      <h1>Hello {user.data.user?.email ?? "World"}</h1>
    </main>
  );
}
