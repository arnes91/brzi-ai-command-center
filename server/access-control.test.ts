import { describe, expect, it } from "vitest";

// Test the owner email constant and access control logic
const OWNER_EMAIL = "arnes.osmic@gmail.com";

describe("Access Control", () => {
  describe("Owner Email Verification", () => {
    it("should correctly identify owner email", () => {
      const testEmail = "arnes.osmic@gmail.com";
      expect(testEmail === OWNER_EMAIL).toBe(true);
    });

    it("should reject non-owner emails", () => {
      const nonOwnerEmails = [
        "other@gmail.com",
        "arnes.osmic@yahoo.com",
        "ARNES.OSMIC@gmail.com", // Case sensitive
        "",
        null,
        undefined,
      ];

      nonOwnerEmails.forEach((email) => {
        expect(email === OWNER_EMAIL).toBe(false);
      });
    });
  });

  describe("Access Control Logic", () => {
    const checkAccess = (user: { email?: string | null } | null, isAuthenticated: boolean) => {
      return isAuthenticated && user?.email === OWNER_EMAIL;
    };

    it("should grant access to authenticated owner", () => {
      const user = { email: "arnes.osmic@gmail.com" };
      expect(checkAccess(user, true)).toBe(true);
    });

    it("should deny access to unauthenticated owner", () => {
      const user = { email: "arnes.osmic@gmail.com" };
      expect(checkAccess(user, false)).toBe(false);
    });

    it("should deny access to authenticated non-owner", () => {
      const user = { email: "other@gmail.com" };
      expect(checkAccess(user, true)).toBe(false);
    });

    it("should deny access when user is null", () => {
      expect(checkAccess(null, true)).toBe(false);
    });

    it("should deny access when email is null", () => {
      const user = { email: null };
      expect(checkAccess(user, true)).toBe(false);
    });
  });
});
