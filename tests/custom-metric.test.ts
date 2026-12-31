import { describe, expect, it } from "vitest";
import { emptyData } from "../src/data/repository";
import { metrics } from "../src/data/metrics";
import { archiveCustomMetric, saveCustomMetric } from "../src/lib/customMetrics";
import { backupSchema, type HealthRecord, type Metric } from "../src/lib/model";
import { referenceDefaults } from "../src/lib/referenceDefaults";

const custom: Metric = {
  id: "custom-lab-1",
  name: "維生素D",
  english: "Custom Metric",
  unit: "ng/mL",
  group: "自訂檢驗",
  icon: "activity",
  color: "#0e8587",
  custom: true,
  referenceLow: 20,
  referenceHigh: 50,
};

const priorRecord: HealthRecord = {
  id: "22000000-0000-4000-8000-000000000001",
  metricId: custom.id,
  value: 32,
  at: "2026-10-14T08:00:00+08:00",
  context: "",
  note: "歷史檢驗",
  institution: "",
  low: 18,
  high: 55,
  source: "demo-local",
};

describe("custom lab definition lifecycle", () => {
  it("updates the existing definition without duplicating it and preserves records", () => {
    const original = emptyData();
    original.custom = [custom];
    original.records = [priorRecord];
    const edited = saveCustomMetric(original, { ...custom, name: "25-OH 維生素D", referenceLow: 25 }, custom.id);
    expect(edited.custom).toHaveLength(1);
    expect(edited.custom[0].id).toBe(custom.id);
    expect(edited.custom[0].name).toBe("25-OH 維生素D");
    expect(edited.records).toEqual([priorRecord]);
  });

  it("archives only a user-defined item and removes dashboard preferences while retaining history", () => {
    const original = emptyData();
    original.custom = [custom];
    original.records = [priorRecord];
    original.settings.homeMetricIds = ["bp", custom.id];
    original.settings.homeTrendMetric = custom.id;
    const deleted = archiveCustomMetric(original, custom.id);
    expect(deleted.custom[0].archived).toBe(true);
    expect(deleted.records).toEqual([priorRecord]);
    expect(deleted.settings.homeMetricIds).toEqual(["bp"]);
    expect(deleted.settings.homeTrendMetric).toBeUndefined();
    expect(backupSchema.parse(deleted).records).toEqual([priorRecord]);
  });

  it("rejects attempts to edit or delete a built-in metric", () => {
    const original = emptyData();
    original.custom = [custom];
    expect(() => saveCustomMetric(original, { ...metrics.find((m) => m.id === "ast")!, name: "誤改" }, "ast")).toThrow();
    expect(() => archiveCustomMetric(original, "ast")).toThrow();
  });

  it("uses edited definition limits for new records but keeps per-record limits when editing history", () => {
    expect(referenceDefaults(custom.id, [], undefined, custom)).toEqual({
      low: 20,
      high: 50,
      lowExclusive: undefined,
      highExclusive: undefined,
    });
    expect(referenceDefaults(custom.id, [priorRecord], priorRecord, { ...custom, referenceLow: 25 })).toEqual({
      low: 18,
      high: 55,
      lowExclusive: undefined,
      highExclusive: undefined,
    });
  });
});
