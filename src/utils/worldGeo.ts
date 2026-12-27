import { geoBounds, geoCentroid } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Topology, GeometryCollection } from 'topojson-specification';
import { resolveCountryClimate } from '../data/ipccRegions';
import { fetchWorldTopoJsonFromObs } from '../services/huaweiCloudClient';
import type { ResolvedCountryData } from '../types/climate';

export interface CountryFeatureItem {
  feature: Feature<Geometry, { name?: string }>;
  isoNumeric: string;
  bounds: [[number, number], [number, number]];
  data: ResolvedCountryData;
}

let cachedFeatures: CountryFeatureItem[] | null = null;

export async function loadWorldCountries(): Promise<CountryFeatureItem[]> {
  if (cachedFeatures) return cachedFeatures;

  const rawTopo = (await fetchWorldTopoJsonFromObs()) as Topology<{
    countries: GeometryCollection<{ name?: string }>;
  }>;

  const collection = feature(
    rawTopo,
    rawTopo.objects.countries
  ) as FeatureCollection<Geometry, { name?: string }>;

  const items: CountryFeatureItem[] = collection.features.map((feat, idx) => {
    const rawId = feat.id ?? idx;
    const isoNumeric = String(rawId).padStart(3, '0');
    const englishName = feat.properties?.name || `Bölge-${isoNumeric}`;
    const centroidRaw = geoCentroid(feat);
    const centroid: [number, number] = [
      Number.isFinite(centroidRaw[0]) ? centroidRaw[0] : 0,
      Number.isFinite(centroidRaw[1]) ? centroidRaw[1] : 0,
    ];
    const bounds = geoBounds(feat);
    const data = resolveCountryClimate(isoNumeric, englishName, centroid);

    return {
      feature: feat,
      isoNumeric,
      bounds,
      data,
    };
  });

  cachedFeatures = items;
  return items;
}
