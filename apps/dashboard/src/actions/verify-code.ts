"use server";

import { createClient } from "@repo/supabase/server";
import { redirect } from "next/navigation";
import { actionClient, SafeActionError } from "@/actions/safe-action";
import { verifyCodeSchema } from "@/actions/schema";

export const verifyCode = actionClient
  .metadata({ name: "auth.verify-code" })
  .inputSchema(verifyCodeSchema)
  .action(async ({ parsedInput: { email, token } }) => {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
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
      throw new SafeActionError(
        "That code didn't work. Try again or request a new one."
      );
    }

    redirect("/");
  });
