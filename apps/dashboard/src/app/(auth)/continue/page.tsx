"use client";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Button } from "@repo/design-system/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@repo/design-system/field";
import { Input } from "@repo/design-system/input";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { MaxWidthWrapper } from "@/components/max-width-wrapper";

const continueSchema = z.object({
  email: z.email({ message: "Enter a valid email address." }),
});

type ContinueValues = z.infer<typeof continueSchema>;

export default function ContinuePage() {
  const form = useForm<ContinueValues>({
    resolver: standardSchemaResolver(continueSchema),
    defaultValues: { email: "" },
    mode: "onBlur",
  });

  const onSubmit = (values: ContinueValues) => {
    console.log("continue:", values);
  };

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
            onSubmit={form.handleSubmit(onSubmit)}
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
              disabled={form.formState.isSubmitting}
              size="lg"
              type="submit"
            >
              Continue with email
            </Button>

            <FieldDescription className="text-center text-xs">
              We&apos;ll never share your email.
            </FieldDescription>
          </form>
        </div>
      </MaxWidthWrapper>
    </main>
  );
}
