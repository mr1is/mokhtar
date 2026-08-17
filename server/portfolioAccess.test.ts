import { describe, expect, it } from "vitest";
import { canManagePortfolio } from "./portfolioAccess";

describe("صلاحية إدارة البورتفوليو", () => {
  it("تسمح لمالك المشروع حتى لو لم يكن دوره محفوظاً كمدير", () => {
    expect(canManagePortfolio({ userOpenId: "owner-1", userRole: "user", ownerOpenId: "owner-1" })).toBe(true);
  });

  it("تسمح للمدير وتمنع المستخدم غير المالك", () => {
    expect(canManagePortfolio({ userOpenId: "member-1", userRole: "admin", ownerOpenId: "owner-1" })).toBe(true);
    expect(canManagePortfolio({ userOpenId: "member-1", userRole: "user", ownerOpenId: "owner-1" })).toBe(false);
  });
});
