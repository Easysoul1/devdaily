import { test, expect } from "@playwright/test"

test.describe("Authentication", () => {
  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/dashboard")
    await expect(page).toHaveURL(/\/login/)
  })

  test("shows login page with form elements", async ({ page }) => {
    await page.goto("/login")
    await expect(page.locator("h1")).toHaveText("Welcome back")
    await expect(page.locator("#login-email")).toBeVisible()
    await expect(page.locator("#login-password")).toBeVisible()
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible()
  })

  test("shows error for empty form submission", async ({ page }) => {
    await page.goto("/login")
    await page.getByRole("button", { name: "Sign in" }).click()
    await expect(page.getByText("Please enter your email and password.")).toBeVisible()
  })

  test("has link to onboarding", async ({ page }) => {
    await page.goto("/login")
    await expect(page.getByText("Start Free")).toBeVisible()
    await expect(page.getByText("Create one free")).toBeVisible()
  })
})

test.describe("Onboarding", () => {
  test("loads onboarding wizard", async ({ page }) => {
    await page.goto("/onboarding")
    await expect(page.locator("h1")).toBeVisible()
  })
})
