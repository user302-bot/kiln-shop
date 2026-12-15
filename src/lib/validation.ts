import { z } from "zod";
import { SHIPPING } from "./pricing";

export const checkoutSchema = z.object({
  email: z.email("Enter a valid email address"),
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  address: z.string().trim().min(4, "Enter your street address").max(120),
  city: z.string().trim().min(2, "Enter your city").max(60),
  postcode: z.string().trim().min(3, "Enter your postcode").max(12),
  country: z.string().trim().min(2, "Choose a country").max(60),
  shipping: z.enum(Object.keys(SHIPPING) as [keyof typeof SHIPPING, ...(keyof typeof SHIPPING)[]]),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const productEditSchema = z.object({
  name: z.string().trim().min(2).max(60),
  priceCents: z.coerce.number().int().min(100, "Price must be at least $1").max(100000),
  stock: z.coerce.number().int().min(0).max(9999),
  description: z.string().trim().min(10).max(400),
  badge: z.enum(["", "new", "best"]),
  active: z.coerce.boolean(),
});
