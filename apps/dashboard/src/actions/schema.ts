import { z } from "zod";

export const baseActionSchema = z.object({
  redirectTo: z.string().optional(),
});

export const continueSchema = z.object({
  email: z.email({ message: "Enter a valid email address." }),
});
