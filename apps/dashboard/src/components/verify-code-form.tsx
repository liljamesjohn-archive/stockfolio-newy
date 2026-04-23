"use client";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useHookFormAction } from "@next-safe-action/adapter-react-hook-form/hooks";
import { Button } from "@repo/design-system/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@repo/design-system/input-otp";
import { Controller } from "react-hook-form";
import { verifyCodeSchema } from "@/actions/schema";
import { verifyCode } from "@/actions/verify-code";

interface VerifyCodeFormProps {
  email: string;
  onBack: () => void;
}

export function VerifyCodeForm({ email, onBack }: VerifyCodeFormProps) {
  const { form, action, handleSubmitWithAction } = useHookFormAction(
    verifyCode,
    standardSchemaResolver(verifyCodeSchema),
    {
      formProps: {
        defaultValues: { email, token: "" },
        mode: "onChange",
      },
    }
  );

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
            <InputOTP
              aria-label="Verification code"
              autoFocus
              maxLength={6}
              {...field}
            >
              <InputOTPGroup className="gap-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <InputOTPSlot
                    className="size-12 rounded-md border-l"
                    index={index}
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length, stable-order slots
                    key={index}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          )}
        />

        {action.result.serverError ? (
          <p className="text-center text-destructive text-sm" role="alert">
            {action.result.serverError}
          </p>
        ) : null}

        <Button
          className="w-full"
          disabled={action.isPending || !form.formState.isValid}
          size="lg"
          type="submit"
        >
          {action.isPending ? "Verifying…" : "Continue"}
        </Button>

        <Button
          className="w-full"
          disabled={action.isPending}
          onClick={onBack}
          size="lg"
          type="button"
          variant="ghost"
        >
          Use a different email
        </Button>
      </form>
    </div>
  );
}
