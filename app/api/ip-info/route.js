import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const isLocalOrInvalidIp = (ip) => {
  if (!ip || typeof ip !== 'string') return true;
  const trimmed = ip.trim();
  return (
    !trimmed ||
    trimmed === 'Unknown' ||
    trimmed === '::1' ||
    trimmed === '127.0.0.1' ||
    trimmed.startsWith('192.168.') ||
    trimmed.startsWith('10.') ||
    trimmed.startsWith('::ffff:127.')
  );
};

export async function POST(request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.email !== 'hoing11111@gmail.com') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ips } = await request.json();

    if (!ips || !Array.isArray(ips) || ips.length === 0) {
      return NextResponse.json({ error: 'No IPs provided' }, { status: 400 });
    }

    // Normalize IPs (handle historical comma-separated x-forwarded-for entries)
    // and keep a mapping from normalized IP -> list of original raw strings
    const normalizedToRaw = new Map();
    ips.forEach((rawIp) => {
      if (!rawIp || typeof rawIp !== 'string') return;
      const cleanIp = rawIp.split(',')[0].trim().replace(/^::ffff:/, '');
      if (isLocalOrInvalidIp(cleanIp)) return;
      if (!normalizedToRaw.has(cleanIp)) {
        normalizedToRaw.set(cleanIp, new Set());
      }
      normalizedToRaw.get(cleanIp).add(rawIp);
    });

    const uniqueCleanIps = Array.from(normalizedToRaw.keys());
    if (uniqueCleanIps.length === 0) {
      return NextResponse.json({});
    }

    // ip-api.com batch endpoint allows up to 100 IPs per request
    const chunkSize = 100;
    let allResults = [];

    for (let i = 0; i < uniqueCleanIps.length; i += chunkSize) {
      const chunk = uniqueCleanIps.slice(i, i + chunkSize);

      // Request fields: query (the IP), status, country, regionName (Province), city (District), isp
      const response = await fetch('http://ip-api.com/batch?fields=query,status,country,regionName,city,isp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(chunk)
      });

      if (response.ok) {
        const data = await response.json();
        allResults = allResults.concat(data);
      }
    }

    // Map results by both clean IP and original raw IP string (so historical rows match)
    const ipMap = {};
    allResults.forEach((result) => {
      if (result.status === 'success') {
        const locationParts = [];
        if (result.city) locationParts.push(result.city);
        if (result.regionName && result.regionName !== result.city) locationParts.push(result.regionName);
        if (result.country) locationParts.push(result.country);

        const info = {
          location: locationParts.join(', ') || 'Unknown',
          isp: result.isp || 'Unknown'
        };

        ipMap[result.query] = info;
        const rawSet = normalizedToRaw.get(result.query);
        if (rawSet) {
          rawSet.forEach((rawIp) => {
            ipMap[rawIp] = info;
          });
        }
      }
    });

    return NextResponse.json(ipMap);
  } catch (error) {
    console.error('IP Info fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
