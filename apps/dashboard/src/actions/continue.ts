"use server";

import { createClient } from "@repo/supabase/server";
import { actionClient, SafeActionError } from "@/actions/safe-action";
import { continueSchema } from "@/actions/schema";

export const continueWithEmail = actionClient
  .metadata({ name: "auth.continue" })
  .inputSchema(continueSchema)
  .action(async ({ parsedInput: { email } }) => {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });

    if (error) {
      if (
        error.code === "over_email_send_rate_limit" ||
        error.code === "over_request_rate_limit"
      ) {
        throw new SafeActionError(
          "Too many requests. Wait a minute, then try again."
        );
      }
      throw new SafeActionError("Something went wrong. Please try again.");
    }

    return { email };
  });
