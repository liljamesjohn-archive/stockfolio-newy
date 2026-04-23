"use client";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useHookFormAction } from "@next-safe-action/adapter-react-hook-form/hooks";
import { Button } from "@repo/design-system/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@repo/design-system/input-otp";
import { Controller, useWatch } from "react-hook-form";
import { verifyCodeSchema } from "@/actions/schema";
import { verifyCode } from "@/actions/verify-code";

interface VerifyCodeFormProps {
  email: string;
}

export function VerifyCodeForm({ email }: VerifyCodeFormProps) {
  const { form, action, handleSubmitWithAction } = useHookFormAction(
    verifyCode,
    standardSchemaResolver(verifyCodeSchema),
    {
      formProps: {
        defaultValues: { email, token: "" },
      },
    }
  );

  const token = useWatch({ control: form.control, name: "token" });

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="text-balance font-semibold text-2xl tracking-tight">
          Enter your code
        </h1>
        <p className="text-pretty text-muted-foreground text-sm">
          We sent a 6-digit code to{" "}
          <span className="font-medium text-foreground">{email}</span>.
        </p>
      </header>

      <form
        className="flex flex-col items-center gap-8"
        noValidate
        onSubmit={handleSubmitWithAction}
      >
        <Controller
          control={form.control}
          name="token"
          render={({ field }) => (
            <InputOTP maxLength={6} {...field}>
              <InputOTPGroup className="gap-3">
                <InputOTPSlot
                  className="size-12 rounded-md border-l"
                  index={0}
                />
                <InputOTPSlot
                  className="size-12 rounded-md border-l"
                  index={1}
                />
                <InputOTPSlot
                  className="size-12 rounded-md border-l"
                  index={2}
                />
                <InputOTPSlot
                  className="size-12 rounded-md border-l"
                  index={3}
                />
                <InputOTPSlot
                  className="size-12 rounded-md border-l"
                  index={4}
                />
                <InputOTPSlot
                  className="size-12 rounded-md border-l"
                  index={5}
                />
              </InputOTPGroup>
            </InputOTP>
          )}
        />

        <Button
          className="w-full"
          disabled={action.isPending || token.length < 6}
          size="lg"
          type="submit"
        >
          {action.isPending ? "Verifying…" : "Continue"}
        </Button>

        {action.result.serverError ? (
          <p className="text-center text-destructive text-sm" role="alert">
            {action.result.serverError}
          </p>
        ) : null}
      </form>
    </div>
  );
}
