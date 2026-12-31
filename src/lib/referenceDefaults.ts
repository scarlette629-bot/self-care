import type { HealthRecord, Metric } from './model';
// Keep the latest record's pair together, including intentional blank limits.
export function referenceDefaults(metricId: string, records: HealthRecord[], editing?: HealthRecord, metric?: Metric) {
  if (editing) return { low: editing.low, high: editing.high, lowExclusive: editing.lowExclusive, highExclusive: editing.highExclusive };
  if (metric?.referenceLow !== undefined || metric?.referenceHigh !== undefined)
    return { low: metric.referenceLow, high: metric.referenceHigh, lowExclusive: metric.referenceLowExclusive, highExclusive: metric.referenceHighExclusive };
  const source = records.filter(r => r.metricId === metricId)
    .reduce<HealthRecord | undefined>((latest,r) => !latest || Date.parse(r.at) >= Date.parse(latest.at) ? r : latest, undefined);
  return source
    ? { low: source.low, high: source.high, lowExclusive: source.lowExclusive, highExclusive: source.highExclusive }
    : { low: metric?.referenceLow, high: metric?.referenceHigh, lowExclusive: metric?.referenceLowExclusive, highExclusive: metric?.referenceHighExclusive };
}
