import { describe, expect, it } from "vitest";
import { membershipApplicationSchema } from "../../src/lib/validation/membership";

const valid = {
  name: "রিফাত হাসান", phone: "০১৭১২৩৪৫৬৭৮", email: "rifat@example.test", institution: "ঢাকা বিশ্ববিদ্যালয়",
  unitType: "বিশ্ববিদ্যালয়", unitName: "ঢাকা বিশ্ববিদ্যালয়", message: "সদস্য হতে চাই",
};

describe("membershipApplicationSchema", () => {
  it("normalizes Bengali phone digits", () => {
    const parsed = membershipApplicationSchema.parse(valid);
    expect(parsed.phone).toBe("01712345678");
  });

  it("rejects unknown fields and invalid contact data", () => {
    expect(membershipApplicationSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(membershipApplicationSchema.safeParse({ ...valid, extra: "not allowed" }).success).toBe(false);
  });
});
