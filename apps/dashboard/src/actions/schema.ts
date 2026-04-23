import { z } from "zod";

export const baseActionSchema = z.object({
  redirectTo: z.string().optional(),
});

export const continueSchema = z.object({
  email: z.email({ message: "Enter a valid email address." }),
});

export const verifyCodeSchema = z.object({
  email: z.email(),
  token: z.string().length(6, { message: "Enter all 6 digits." }),
});
