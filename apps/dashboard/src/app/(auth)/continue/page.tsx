"use client";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useHookFormAction } from "@next-safe-action/adapter-react-hook-form/hooks";
import { Button } from "@repo/design-system/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/design-system/field";
import { Input } from "@repo/design-system/input";
import { Controller } from "react-hook-form";
import { continueWithEmail } from "@/actions/continue";
import { continueSchema } from "@/actions/schema";
import { MaxWidthWrapper } from "@/components/max-width-wrapper";

export default function ContinuePage() {
  const { form, action, handleSubmitWithAction } = useHookFormAction(
    continueWithEmail,
    standardSchemaResolver(continueSchema),
    {
      formProps: {
        defaultValues: { email: "" },
        mode: "onBlur",
      },
    }
  );

  if (action.hasSucceeded) {
    const sentTo = action.result.data?.email;
    return (
      <main className="flex flex-1 flex-col items-center justify-center">
        <MaxWidthWrapper className="max-w-md">
          <header className="flex flex-col gap-2 text-center">
            <h1 className="text-balance font-semibold text-2xl tracking-tight">
              Check your inbox
            </h1>
            <p className="text-pretty text-muted-foreground text-sm">
              We sent a sign-in email to{" "}
              <span className="font-medium text-foreground">{sentTo}</span>.
            </p>
          </header>
        </MaxWidthWrapper>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center">
      <MaxWidthWrapper className="max-w-md">
        <div className="flex flex-col gap-10">
          <header className="flex flex-col gap-2 text-center">
            <h1 className="text-balance font-semibold text-2xl tracking-tight">
              Continue to Stockfolio
            </h1>
            <p className="text-pretty text-muted-foreground text-sm">
              Enter your email. We&apos;ll send you a code.
            </p>
          </header>

          <form
            className="flex flex-col gap-6"
            noValidate
            onSubmit={handleSubmitWithAction}
          >
            <FieldGroup>
              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Your email</FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      autoComplete="email"
                      autoFocus
                      className="h-10"
                      id="email"
                      inputMode="email"
                      type="email"
                    />
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : null}
                  </Field>
                )}
              />
            </FieldGroup>

            <Button
              className="w-full"
              disabled={action.isPending}
              size="lg"
              type="submit"
            >
              {action.isPending ? "Sending…" : "Continue with email"}
            </Button>

            {action.result.serverError ? (
              <p className="text-center text-destructive text-sm" role="alert">
                {action.result.serverError}
              </p>
            ) : null}

            <FieldDescription className="text-center text-xs">
              We&apos;ll never share your email.
            </FieldDescription>
          </form>
        </div>
      </MaxWidthWrapper>
    </main>
  );
}
