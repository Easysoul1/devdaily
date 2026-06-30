import { describe, it, expect } from "vitest"
import { cn } from "@/lib/utils"

describe("cn", () => {
  it("should join class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar")
  })

  it("should filter falsy values", () => {
    expect(cn("foo", false, null, undefined, "bar")).toBe("foo bar")
  })

  it("should return empty string for no args", () => {
    expect(cn()).toBe("")
  })

  it("should return empty string for all falsy", () => {
    expect(cn(false, null, undefined)).toBe("")
  })
})
