import type { Backup, Metric } from "./model";

export function saveCustomMetric(b: Backup, metric: Metric, editingId?: string): Backup {
  if (!metric.custom) throw new Error("只能儲存使用者建立的自訂項目");
  if (editingId) {
    if (!b.custom.some((item) => item.id === editingId && item.custom))
      throw new Error("只可編輯使用者建立的自訂項目");
    return {
      ...b,
      custom: b.custom.map((item) => item.id === editingId ? { ...metric, id: editingId, custom: true } : item),
    };
  }
  if (b.custom.some((item) => item.id === metric.id))
    throw new Error("自訂項目識別碼已存在");
  return { ...b, custom: [...b.custom, metric] };
}

export function archiveCustomMetric(b: Backup, id: string): Backup {
  if (!b.custom.some((item) => item.id === id && item.custom))
    throw new Error("只可刪除使用者建立的自訂項目");
  return {
    ...b,
    custom: b.custom.map((item) => item.id === id ? { ...item, archived: true } : item),
    settings: {
      ...b.settings,
      homeMetricIds: b.settings.homeMetricIds?.filter((itemId) => itemId !== id),
      hidden: b.settings.hidden.filter((itemId) => itemId !== id),
      homeTrendMetric: b.settings.homeTrendMetric === id ? undefined : b.settings.homeTrendMetric,
    },
  };
}
