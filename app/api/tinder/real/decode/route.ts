import { NextRequest } from "next/server";

function parseProtobuf(bytes: Uint8Array, depth = 0): any {
  const result: any = {};
  let i = 0;

  while (i < bytes.length) {
    try {
      const tag = bytes[i++];
      if (!tag) break;

      const fieldNum = tag >> 3;
      const wireType = tag & 0x07;

      if (wireType === 0) { // Varint
        let value = 0;
        let shift = 0;
        while (i < bytes.length && bytes[i] & 0x80) {
          value |= (bytes[i++] & 0x7f) << shift;
          shift += 7;
        }
        if (i < bytes.length) {
          value |= bytes[i++] << shift;
        }
        result[`field_${fieldNum}_varint`] = value;
      } else if (wireType === 2) { // Length-delimited
        if (i >= bytes.length) break;
        let len = 0;
        let shift = 0;
        while (i < bytes.length && bytes[i] & 0x80) {
          len |= (bytes[i++] & 0x7f) << shift;
          shift += 7;
        }
        if (i < bytes.length) {
          len |= bytes[i++] << shift;
        }

        if (i + len > bytes.length) break;
        const data = bytes.slice(i, i + len);
        i += len;

        // Try to decode as string
        try {
          const str = new TextDecoder().decode(data);
          if (/^[\x20-\x7E\s]+$/.test(str) && str.length > 0) {
            result[`field_${fieldNum}_string`] = str;

            // Check if it looks like a token
            if (str.length > 20 && /^[A-Za-z0-9._-]+$/.test(str)) {
              result.refresh_token = str;
            }
          } else {
            // Try to parse as nested message
            if (depth < 3) {
              const nested = parseProtobuf(data, depth + 1);
              if (Object.keys(nested).length > 0) {
                result[`field_${fieldNum}_message`] = nested;
              } else {
                result[`field_${fieldNum}_bytes`] = Array.from(data.slice(0, 20)).map(b => b.toString(16).padStart(2, '0')).join(' ');
              }
            }
          }
        } catch (e) {
          result[`field_${fieldNum}_bytes`] = Array.from(data.slice(0, 20)).map(b => b.toString(16).padStart(2, '0')).join(' ');
        }
      } else {
        break;
      }
    } catch (e) {
      break;
    }
  }

  return result;
}

export async function POST(request: NextRequest) {
  try {
    const { hex } = await request.json();

    if (!hex) {
      return new Response(JSON.stringify({ error: "Hex string required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Convert hex to bytes
    const bytes = new Uint8Array(hex.match(/.{1,2}/g).map((byte: string) => parseInt(byte, 16)));

    const parsed = parseProtobuf(bytes);

    return new Response(JSON.stringify({
      raw_hex: hex,
      length: bytes.length,
      parsed,
      refresh_token: parsed.refresh_token || null
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : "Unknown error"
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
