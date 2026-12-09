import { z } from "zod";
export const credentials = z.object({
  username: z.string().regex(/^[a-z0-9_]{3,24}$/, "Use 3–24 lowercase letters, numbers or underscores."),
  password: z.string().min(12).max(72),
});
export function transition(status: string, action: string) {
  if (status === "PENDING" && action === "approve") return "APPROVED";
  if (status === "PENDING" && action === "reject") return "REJECTED";
  if (status === "APPROVED" && action === "consume") return "PLAYED";
  throw new Error("Invalid clip transition.");
}
export function spendCredit(balance: number) {
  if (!Number.isSafeInteger(balance) || balance < 1) throw new Error("Insufficient credits.");
  return balance - 1;
}
