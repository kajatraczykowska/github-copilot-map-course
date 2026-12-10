import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage.ts";

/**
 * Exercise 3 — Model bake-off.
 *
 * Generate the body of these tests THREE times using different model tiers
 * (Auto, a fast/lightweight model, and a reasoning model) via the model
 * picker, then record what differed in RESULTS.md.
 *
 * Valid demo credentials: standard_user / secret_sauce
 */

test.describe("login flow", () => {
  test("a valid user can sign in", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login("standard_user", "secret_sauce");

    await expect(login.welcomeMessage()).toBeVisible();
    await expect(login.welcomeMessage()).toContainText("standard_user");
  });

  test("an invalid user sees an error", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login("invalid_user", "wrong_password");

    await expect(login.errorMessage()).toBeVisible();
    await expect(login.errorMessage()).toContainText("Invalid credentials");
  });
});
