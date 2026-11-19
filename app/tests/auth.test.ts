import bcrypt from "bcrypt";
import {
  hashPassword,
  verifyPassword,
  generateToken,
  sessionMap,
} from "@/backend/lib/auth";

describe("Authentication utilities", () => {
  describe("hashPassword", () => {
    it("should hash a password", async () => {
      const password = "testPassword123";

      const hash = await hashPassword(password);

      expect(hash).not.toBe(password);
      expect(hash).toBeTruthy();
      expect(await bcrypt.compare(password, hash)).toBe(true);
    });

    it("should produce different hashes for the same password", async () => {
      const password = "testPassword123";

      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe("verifyPassword", () => {
    it("should return true for the correct password", async () => {
      const password = "testPassword123";
      const hash = await hashPassword(password);

      const result = await verifyPassword(password, hash);

      expect(result).toBe(true);
    });

    it("should return false for an incorrect password", async () => {
      const password = "testPassword123";
      const wrongPassword = "wrongPassword123";
      const hash = await hashPassword(password);

      const result = await verifyPassword(wrongPassword, hash);

      expect(result).toBe(false);
    });
  });

  describe("generateToken", () => {
    it("should generate a UUID", () => {
      const token = generateToken();

      expect(token).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    });

    it("should generate unique tokens", () => {
      const token1 = generateToken();
      const token2 = generateToken();

      expect(token1).not.toBe(token2);
    });
  });

  describe("sessionMap", () => {
    beforeEach(() => {
      sessionMap.clear();
    });

    it("should store and retrieve a session", () => {
      const userId = "user-123";
      const token = generateToken();

      sessionMap.set(token, userId);

      expect(sessionMap.get(token)).toBe(userId);
    });

    it("should return undefined for a token that does not exist", () => {
      expect(sessionMap.get("nonexistent-token")).toBeUndefined();
    });
  });
});
