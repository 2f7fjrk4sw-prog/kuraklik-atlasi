/**
 * Huawei Cloud OBS (Object Storage Service) Statik Harita & Veri Yükleme Betiği
 * Bölge: TR-Istanbul (tr-west-1) · Uç Nokta: obs.tr-west-1.myhuaweicloud.com
 *
 * Kullanım:
 *   HUAWEI_AK=xxx HUAWEI_SK=yyy HUAWEI_OBS_BUCKET=kuraklik-atlasi-obs node huawei-cloud/obs/upload-obs-assets.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const REGION = process.env.HUAWEI_REGION || 'tr-west-1';
const BUCKET = process.env.HUAWEI_OBS_BUCKET || 'kuraklik-atlasi-obs';
const AK = process.env.HUAWEI_AK;
const SK = process.env.HUAWEI_SK;

async function uploadObjectToObs(objectKey, filePath, contentType = 'application/json') {
  if (!AK || !SK) {
    console.error('Eksik kimlik bilgisi: HUAWEI_AK ve HUAWEI_SK ortam değişkenlerini tanımlayın.');
    process.exit(1);
  }

  const content = await fs.readFile(filePath);
  const dateUtc = new Date().toUTCString();
  const canonicalResource = `/${BUCKET}/${objectKey}`;
  const stringToSign = `PUT\n\n${contentType}\n${dateUtc}\n${canonicalResource}`;
  const signature = crypto.createHmac('sha1', SK).update(stringToSign, 'utf8').digest('base64');

  const url = `https://${BUCKET}.obs.${REGION}.myhuaweicloud.com/${objectKey}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Date: dateUtc,
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
      Authorization: `OBS ${AK}:${signature}`,
    },
    body: content,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OBS yükleme hatası (${res.status}): ${text}`);
  }
  console.log(`[OBS OK] ${url} (${content.byteLength} bayt)`);
}

const geoFile = path.resolve('public/obs-bucket/geo/countries-110m.json');
await uploadObjectToObs('geo/countries-110m.json', geoFile);
