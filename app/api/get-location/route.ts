import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get IP from various headers (for different hosting providers)
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const cfConnectingIp = request.headers.get('cf-connecting-ip');
    
    // Parse the IP (forwarded can be a comma-separated list)
    let ip = cfConnectingIp || realIp || forwarded?.split(',')[0] || 'Unknown';
    
    // Remove any port numbers
    ip = ip.trim().split(':')[0];

    // For local/development IPs, use a fallback
    if (ip === '::1' || ip === '127.0.0.1' || ip === 'Unknown' || ip.startsWith('192.168') || ip.startsWith('10.')) {
      // Use a public IP lookup service as fallback
      try {
        const publicIpResponse = await fetch('https://api.ipify.org?format=json');
        const publicIpData = await publicIpResponse.json();
        ip = publicIpData.ip;
      } catch (error) {
        console.error('Failed to get public IP:', error);
      }
    }

    // Get location data from ip-api.com (free, no key required)
    let locationData = {
      ip,
      city: 'Unknown',
      region: 'Unknown',
      country: 'Unknown',
      countryCode: 'XX',
      timezone: 'Unknown',
      isp: 'Unknown',
    };

    if (ip !== 'Unknown') {
      try {
        const geoResponse = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,timezone,isp`);
        const geoData = await geoResponse.json();

        if (geoData.status === 'success') {
          locationData = {
            ip,
            city: geoData.city || 'Unknown',
            region: geoData.regionName || geoData.region || 'Unknown',
            country: geoData.country || 'Unknown',
            countryCode: geoData.countryCode || 'XX',
            timezone: geoData.timezone || 'Unknown',
            isp: geoData.isp || 'Unknown',
          };
        }
      } catch (error) {
        console.error('Failed to get geolocation:', error);
      }
    }

    return NextResponse.json(locationData);
  } catch (error) {
    console.error('Error in get-location:', error);
    return NextResponse.json(
      { 
        ip: 'Unknown',
        city: 'Unknown',
        region: 'Unknown',
        country: 'Unknown',
        countryCode: 'XX',
        timezone: 'Unknown',
        isp: 'Unknown',
        error: 'Failed to get location' 
      },
      { status: 500 }
    );
  }
}
