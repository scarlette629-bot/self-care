import { test, expect } from "@playwright/test";

test("custom lab add, edit, delete, reload, home visibility, and backup persistence", async ({ page }) => {
  await page.goto("/labs");
  await page.getByRole("button", { name: "新增自訂檢驗指標" }).click();
  await page.locator('select[name="group"]').selectOption("自訂檢驗");
  await page.getByLabel("指標名稱").fill("維生素D測試");
  await page.getByLabel("單位").fill("ng/mL");
  await page.getByLabel("參考值下限", { exact: true }).fill("20");
  await page.getByLabel("參考值上限", { exact: true }).fill("50");
  await page.getByRole("button", { name: "建立指標" }).click();

  await expect(page.getByRole("heading", { name: "自訂檢驗項目", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "自訂檢驗項目管理" }).getByText("維生素D測試", { exact: true })).toBeVisible();
  await page.getByRole("region", { name: "自訂檢驗項目管理" }).getByRole("checkbox", { name: "維生素D測試加入首頁" }).check();
  await page.getByRole("button", { name: "新增維生素D測試" }).click();
  await page.getByRole("spinbutton", { name: "數值（ng/mL）" }).fill("32");
  await expect(page.getByRole("spinbutton", { name: "報告參考下限" })).toHaveValue("20");
  await expect(page.getByRole("spinbutton", { name: "報告參考上限" })).toHaveValue("50");
  await page.getByRole("button", { name: "儲存紀錄" }).click();

  await page.getByRole("button", { name: "編輯自訂檢驗維生素D測試" }).click();
  await page.getByLabel("指標名稱").fill("25-OH 維生素D");
  await page.getByLabel("單位").fill("nmol/L");
  await page.getByLabel("參考值下限", { exact: true }).fill("30");
  await page.getByLabel("參考值上限", { exact: true }).fill("80");
  await page.getByRole("button", { name: "儲存變更" }).click();
  await expect(page.getByRole("button", { name: "編輯自訂檢驗25-OH 維生素D" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "編輯自訂檢驗25-OH 維生素D" })).toBeVisible();
  await expect(page.getByText("參考值：≥30 至 ≤80", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "新增25-OH 維生素D" }).click();
  await expect(page.getByRole("spinbutton", { name: "報告參考下限" })).toHaveValue("30");
  await expect(page.getByRole("spinbutton", { name: "報告參考上限" })).toHaveValue("80");
  await page.getByRole("spinbutton", { name: "數值（nmol/L）" }).fill("54");
  await page.getByRole("button", { name: "儲存紀錄" }).click();

  const csvDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: "CSV 匯出" }).click();
  const csvPath = await (await csvDownload).path();
  const fs = await import("node:fs/promises");
  const csv = await fs.readFile(csvPath!, "utf8");
  expect(csv).toContain("25-OH 維生素D");
  expect(csv).toContain("32");
  expect(csv).toContain("54");

  await page.getByRole("button", { name: "刪除自訂檢驗25-OH 維生素D" }).click();
  await expect(page.getByRole("heading", { name: "刪除自訂檢驗「25-OH 維生素D」？" })).toBeVisible();
  await expect(page.getByText(/既有檢驗紀錄及歷史數據會保留/)).toBeVisible();
  await page.getByRole("button", { name: "取消", exact: true }).click();
  await expect(page.getByRole("region", { name: "自訂檢驗項目管理" }).getByText("25-OH 維生素D", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "刪除自訂檢驗25-OH 維生素D" }).click();
  await page.getByRole("button", { name: "確認", exact: true }).click();
  await expect(page.getByRole("button", { name: "刪除自訂檢驗25-OH 維生素D" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "刪除自訂檢驗AST" })).toHaveCount(0);

  await page.goto("/");
  await expect(page.getByRole("button", { name: "新增25-OH 維生素D" })).toHaveCount(0);
  await page.goto("/timeline");
  await expect(page.getByText("25-OH 維生素D 54 nmol/L")).toBeVisible();

  await page.goto("/profile");
  const backupDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /匯出完整 JSON 備份/ }).click();
  const backupPath = await (await backupDownload).path();
  const backup = JSON.parse(await fs.readFile(backupPath!, "utf8"));
  expect(backup.custom).toEqual(expect.arrayContaining([expect.objectContaining({ name: "25-OH 維生素D", archived: true })]));
  const editedId = backup.custom.find((m: { name: string }) => m.name === "25-OH 維生素D").id;
  expect(backup.records.filter((r: { metricId: string }) => r.metricId === editedId).map((r: { value: number }) => r.value)).toEqual([32, 54]);
});






