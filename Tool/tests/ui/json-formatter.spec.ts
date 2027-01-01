import { expect, test } from "@playwright/test";

test("editing through incomplete JSON keeps focus and the caret as path results change", async ({ page }) => {
  await page.setViewportSize({ width: 860, height: 580 });
  await page.goto("/tools/json-formatter/?locale=zh-Hans&appearance=light");
  const editor = page.locator(".cm-content");
  const results = page.locator(".json-highlight");
  await editor.click();
  await page.keyboard.insertText('{"a":1}');
  await expect(page.getByText("有效 JSON", { exact: true })).toBeVisible();
  await editor.locator(".cm-line").click();
  await expect(results).toBeVisible();
  await expect(editor).toBeFocused();

  await page.keyboard.press("End");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press(",");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toContainText("无效 JSON");
  await expect(results).toBeHidden();
  await expect(editor).toBeFocused();

  await page.keyboard.type('"b":2');
  await expect(results).toContainText('"b": 2');
  await expect(editor).toBeFocused();
  await page.keyboard.press("3");
  await expect(results).toContainText('"b": 23');
  await page.keyboard.press("ControlOrMeta+z");
  await expect(editor).toBeFocused();
  await expect(editor).not.toContainText("23");
});

test("smart quote delimiters work without changing punctuation inside JSON strings", async ({ page }) => {
  await page.setViewportSize({ width: 1040, height: 640 });
  await page.goto("/tools/json-formatter/?locale=en&appearance=dark");
  const editor = page.locator(".cm-content");
  await editor.click();
  await page.keyboard.type("{");
  await page.keyboard.press("Enter");
  await page.keyboard.insertText("“");
  await page.keyboard.type("page title");
  await page.keyboard.insertText("”");
  await page.keyboard.type(': "');
  await page.keyboard.insertText("“");
  await page.keyboard.insertText("示例");
  await page.keyboard.insertText("”");
  await page.keyboard.type('"');
  await expect(page.getByText("Valid JSON", { exact: true })).toBeVisible();
  await expect(editor).toContainText('"page title": "“示例”"');
});
