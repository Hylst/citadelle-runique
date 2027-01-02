import { expect, test, type Browser, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectCleanAxe(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const summary = results.violations
    .map((violation) => `${violation.id}(${violation.nodes.length}: ${violation.nodes.slice(0, 2).map((node) => node.target.join(" ")).join(" | ")})`)
    .join(", ");
  expect(summary, `violations axe sur ${label}`).toBe("");
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `debordement horizontal sur ${label}`).toBeLessThanOrEqual(1);
}

async function expectTargetsAtLeast44(page: Page, label: string) {
  const small = await page.evaluate(() => {
    const selector = 'button, a[href], input, select, textarea, [role="button"], summary, [tabindex]:not([tabindex="-1"])';
    return [...document.querySelectorAll(selector)].flatMap((element) => {
      if (element.closest('[inert], [aria-hidden="true"]')) return [];
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (rect.width < 1 || rect.height < 1 || style.display === "none" || style.visibility === "hidden") return [];
      if (element.checkVisibility && !element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return [];
      if (Math.round(rect.width) >= 44 && Math.round(rect.height) >= 44) return [];
      const label = (element.getAttribute("aria-label") || element.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
      return [`${label} ${Math.round(rect.width)}x${Math.round(rect.height)}`];
    });
  });
  expect(small, `commandes sous 44 px sur ${label}`).toEqual([]);
}

async function mobileContext(browser: Browser, width: number, height: number) {
  return browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
}

async function startFirstLevel(page: Page) {
  await page.getByRole("button", { name: "Passer le tutoriel" }).last().click();
  await expect(page.getByRole("dialog", { name: /ROYAUMES TELLURIQUES/ })).toBeVisible();
  await page.getByRole("button", { name: /Prairies d'Émeraude/ }).first().click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("tutoriel, royaumes et partie accessibles sur trois formats", async ({ browser }) => {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
  ] as const) {
    const context = await mobileContext(browser, width, height);
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text().slice(0, 140)); });
    page.on("pageerror", (error) => errors.push(String(error).slice(0, 140)));
    await page.goto("./", { waitUntil: "domcontentloaded" });
    const onboarding = page.getByRole("dialog");
    await expect(onboarding).toBeVisible();
    await expect(onboarding.getByRole("heading", { level: 2, name: "Bienvenue, Gardien" })).toBeVisible();
    await expect(page.getByRole("main")).toHaveCount(1);
    await expectCleanAxe(page, `tutoriel ${width}x${height}`);
    await expectTargetsAtLeast44(page, `tutoriel ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `tutoriel ${width}x${height}`);

    for (let step = 0; step < 4; step++) await onboarding.getByRole("button", { name: "Suivant", exact: true }).click();
    await expectCleanAxe(page, `tutoriel etape 5 ${width}x${height}`);
    await expectTargetsAtLeast44(page, `tutoriel etape 5 ${width}x${height}`);
    await onboarding.getByRole("button", { name: "Suivant", exact: true }).click();
    await onboarding.getByRole("button", { name: "Commencer", exact: true }).click();

    const levelSelect = page.getByRole("dialog", { name: /ROYAUMES TELLURIQUES/ });
    await expect(levelSelect).toBeVisible();
    await expectCleanAxe(page, `royaumes ${width}x${height}`);
    await expectTargetsAtLeast44(page, `royaumes ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `royaumes ${width}x${height}`);

    await levelSelect.getByRole("button", { name: /Prairies d'Émeraude/ }).first().click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Arène de bataille" })).toBeVisible();
    await expectCleanAxe(page, `partie ${width}x${height}`);
    await expectTargetsAtLeast44(page, `partie ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `partie ${width}x${height}`);

    const overlap = await page.evaluate(() => {
      const timeline = document.querySelector(".wave-timeline")?.getBoundingClientRect();
      const hotbar = document.querySelector(".absolute.bottom-4")?.getBoundingClientRect();
      const header = document.querySelector("header")?.getBoundingClientRect();
      const buttons = [...document.querySelectorAll("header button")].map((button) => button.getBoundingClientRect());
      return {
        timelineBottom: timeline ? Math.round(timeline.bottom) : 0,
        hotbarTop: hotbar ? Math.round(hotbar.top) : 0,
        headerBottom: header ? Math.round(header.bottom) : 0,
        clipped: buttons.filter((rect) => rect.left < -1 || rect.right > window.innerWidth + 1).length,
      };
    });
    expect(overlap.timelineBottom, `chronologie au-dessus des sorts ${width}x${height}`).toBeLessThanOrEqual(overlap.hotbarTop + 1);
    expect(overlap.clipped, `commandes d'en-tete visibles ${width}x${height}`).toBe(0);

    await page.getByRole("button", { name: /Lancer l'onde 1/ }).click();
    await expect(page.getByText(/1\/5/).first()).toBeVisible();
    expect(errors, `erreurs console ${width}x${height}`).toEqual([]);
    await context.close();
  }
});

test("menu, reglages, encyclopedie et sort accessibles en 390 et 320", async ({ browser }) => {
  for (const [width, height] of [
    [390, 844],
    [320, 568],
  ] as const) {
    const context = await mobileContext(browser, width, height);
    const page = await context.newPage();
    await page.goto("./", { waitUntil: "domcontentloaded" });
    await startFirstLevel(page);

    await page.getByRole("button", { name: "Plus d'options" }).click();
    await expectCleanAxe(page, `menu ${width}x${height}`);
    await expectTargetsAtLeast44(page, `menu ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `menu ${width}x${height}`);

    await page.getByRole("button", { name: "Paramètres", exact: true }).click();
    const settings = page.getByRole("dialog", { name: /PARAMÈTRES TELLURIQUES/ });
    await expect(settings).toBeVisible();
    await expectCleanAxe(page, `parametres ${width}x${height}`);
    await expectTargetsAtLeast44(page, `parametres ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `parametres ${width}x${height}`);
    const toggle = settings.getByRole("button", { name: "Tremblement d'Écran" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await settings.getByRole("button", { name: "Fermer les paramètres" }).click();
    await expect(settings).toHaveCount(0);

    await page.getByRole("button", { name: "Plus d'options" }).click();
    await page.getByRole("button", { name: "Encyclopédie", exact: true }).click();
    const encyclopedia = page.getByRole("dialog", { name: /CODEX MAGICA/ });
    await expect(encyclopedia).toBeVisible();
    await expectCleanAxe(page, `encyclopedie ${width}x${height}`);
    await expectTargetsAtLeast44(page, `encyclopedie ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `encyclopedie ${width}x${height}`);
    await encyclopedia.getByRole("button", { name: "Bestiaire Géométrique" }).click();
    await expectCleanAxe(page, `bestiaire ${width}x${height}`);
    await encyclopedia.getByRole("button", { name: "Fermer l'encyclopédie" }).click();
    await expect(encyclopedia).toHaveCount(0);

    await page.locator('button[title^="Frappe de Météore"]').click();
    await expect(page.getByText("INCANTATION DE MÉTÉORE ACTIVE")).toBeVisible();
    await expectCleanAxe(page, `meteore ${width}x${height}`);
    await expectTargetsAtLeast44(page, `meteore ${width}x${height}`);
    await expectNoHorizontalOverflow(page, `meteore ${width}x${height}`);
    await page.getByRole("button", { name: "Annuler", exact: true }).click();
    await expect(page.getByText("INCANTATION DE MÉTÉORE ACTIVE")).toHaveCount(0);
    await context.close();
  }
});

test("bureau 1440 : infobulle, reglages et encyclopedie sans violation", async ({ page }) => {
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await startFirstLevel(page);
  await expectCleanAxe(page, "partie 1440");
  await expectTargetsAtLeast44(page, "partie 1440");
  await page.locator('button[title^="Frappe de Météore"]').hover();
  await expect(page.getByText("Frappe de Météore").last()).toBeVisible();
  await page.waitForTimeout(300);
  await expectCleanAxe(page, "infobulle 1440");
  await page.getByRole("button", { name: "Plus d'options" }).click();
  await page.getByRole("button", { name: "Paramètres", exact: true }).click();
  await expect(page.getByRole("dialog", { name: /PARAMÈTRES TELLURIQUES/ })).toBeVisible();
  await page.waitForTimeout(350);
  await expectCleanAxe(page, "parametres 1440");
  await expectTargetsAtLeast44(page, "parametres 1440");
});

test("sauvegarde abimee ou hostilisee : aucune erreur et retour au tutoriel", async ({ browser }) => {
  const context = await mobileContext(browser, 390, 844);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error).slice(0, 140)));
  await page.addInitScript(() => {
    localStorage.setItem("citadelle_runique_progress_v1", "{sauvegarde cassee");
    localStorage.setItem("citadelle_runique_settings_v1", JSON.stringify({ difficulty: "triche", masterVolume: "fort", screenShake: "oui" }));
  });
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("dialog", { name: /Bienvenue, Gardien/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "CITADELLE RUNIQUE" })).toBeVisible();
  await expectCleanAxe(page, "sauvegarde abimee");
  expect(errors).toEqual([]);
  await context.close();
});
