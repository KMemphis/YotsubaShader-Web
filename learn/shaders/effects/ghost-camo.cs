title: Ghost Camo | Camuflaje óptico
model: runner
loop: 4

== surface GhostCamo | Optical cloak | Capa óptica
palette: #04121a #0c5a78 #1fd6ff #a6f6ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Clear=0.6 Clarity|Transparencia, Cells=0.6 Cells|Celdas

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float3 Bump(float3 p, float3 n, float freq, float amount)
{
    float3 q = p * freq;
    float c = Noise3(q, 64f);
    float x = Noise3(q + float3(0.35f, 0f, 0f), 64f) - c;
    float y = Noise3(q + float3(0f, 0.35f, 0f), 64f) - c;
    float z = Noise3(q + float3(0f, 0f, 0.35f), 64f) - c;
    return normalize(n - float3(x, y, z) * amount);
}

float RoomLight(float3 r)
{
    float sky = 0.10f + 0.28f * smoothstep(-0.3f, 0.9f, r.Y);
    float key = smoothstep(0.62f, 0.86f, dot(r, normalize(float3(0.55f, 0.65f, 0.62f))));
    float strip = smoothstep(0.17f, 0.05f, abs(r.X + 0.62f)) * smoothstep(-0.5f, 0.1f, r.Y);
    float low = smoothstep(0.12f, 0.02f, abs(r.Y + 0.32f)) * 0.28f;
    return sky + key * 0.95f + strip * 0.6f + low;
}

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
}

float3 Hexa(float2 q)
{
    float ax = q.X - floor(q.X) - 0.5f;
    float ay = q.Y - floor(q.Y / 1.7320508f) * 1.7320508f - 0.8660254f;
    float bx = q.X - 0.5f - floor(q.X - 0.5f) - 0.5f;
    float by = q.Y - 0.8660254f - floor((q.Y - 0.8660254f) / 1.7320508f) * 1.7320508f - 0.8660254f;
    float gx = ax;
    float gy = ay;
    if (bx * bx + by * by < ax * ax + ay * ay)
    {
        gx = bx;
        gy = by;
    }
    float d = max(abs(gx), abs(gx) * 0.5f + abs(gy) * 0.8660254f);
    return float3(0.5f - d, q.X - gx, q.Y - gy);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float3 h = Hexa(Planar(p, n) * 15f);
    float id = Hash(float3(floor(h.Y * 5f + 90f), floor(h.Z * 5f + 90f), 6f));

    float level = -0.95f + 1.9f * (0.5f - 0.5f * cos(t * 6.2831853f));
    float gap = level - p.Y + (id - 0.5f) * 0.32f;
    float shown = smoothstep(-0.02f, 0.02f, gap);
    float scan = exp(-abs(gap) * 13f);

    float3 eye = Eye(p);
    float3 r = reflect(-eye, Bump(p, n, 7f, 0.4f));
    float shine = RoomLight(r);
    float rim = pow(1f - saturate(abs(dot(n, Eye(p)))), 1.7f);
    float bend = 0.5f + 0.5f * sin((r.X * 2f + r.Y * 3f + t) * 6.2831853f);
    float4 glass = Ramp(0.2f + bend * 0.2f) * 0.5f + Ramp(0.62f) * (rim * 0.95f) + Ramp(0.95f) * (pow(shine, 3f) * 0.75f);
    float line = smoothstep(0.06f, 0.015f, h.X);
    float fail = step(0.93f, frac(id * 3f + t)) * P.Cells;
    glass = glass + Ramp(0.5f) * (line * (0.1f + scan) * P.Cells * 1.3f + fail * 0.5f);

    float4 real = tex * (Light(n) * 1.2f) + Ramp(0.5f) * (rim * 0.4f);
    float4 color = Mix(glass, real, shown) + Ramp(0.52f) * (scan * (0.25f + line * 0.9f)) + Ramp(0.95f) * (exp(-abs(gap) * 60f) * 0.7f);
    color = Mix(Tint(tex, Light(n)), saturate(color), saturate(P.Intensity * 1.25f));
    float seen = 0.16f + rim * 0.75f + pow(shine, 3f) * 0.6f + line * scan + fail * 0.4f + Lum(uv) * 0.12f;
    float alpha = lerp(lerp(1f, saturate(seen), P.Clear * 1.6f * step(0.001f, P.Clear)), 1f, saturate(shown + scan * 0.8f));
    color.W = tex.W * lerp(1f, saturate(alpha), saturate(P.Intensity * 1.25f));
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float level = -0.95f + 1.9f * (0.5f - 0.5f * cos(t * 6.2831853f));
    return n * (exp(-abs(level - p.Y) * 11f) * 0.022f * P.Intensity);
}

== shell GhostCamoScanSparks add all | Scan sparks | Destellos de escáner
palette: #04243a #0c86b8 #2fe0ff #b8f8ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Amount=0.5 Amount|Cantidad

float Embers(float3 q, float period, float amount)
{
    float3 c = floor(q);
    float3 f = q - c;
    float h = Hash(float3(c.X, Wrap(c.Y, period), c.Z));
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.28f + 0.44f * frac(k * 13.7f), 0.28f + 0.44f * frac(k * 31.3f), 0.28f + 0.44f * frac(k * 71.9f));
    float size = 0.1f + 0.17f * frac(k * 5.3f);
    float d = distance(f, o);
    return smoothstep(size, size * 0.25f, d) + 0.35f * smoothstep(size * 1.7f, 0f, d);
}

float3 Away(float3 p, float3 n)
{
    return n * 0.07f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 17f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 6f, q.Z), 6f, 0.05f + P.Amount * 0.08f);
    float4 c = Ramp(0.4f + s * 0.6f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
