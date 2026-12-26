title: Moonsilk Fan | Abanico de seda lunar
model: fan
loop: 6

== surface MoonsilkFan | Pearl and silk | Nácar y seda
palette: #3fd8d8 #a78bff #ff8fc0 #ffe9d8 #e8926a
controls: Intensity=0.8 Intensity|Intensidad, Sheen=0.6 Iridescence|Irisación, Carving=0.65 Carving|Tallado

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Edge(float2 uv, float w)
{
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    return sqrt(a * a + b * b);
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float3 Carve(float3 n, float2 uv, float amount)
{
    float w = 0.0012f;
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    float3 side = normalize(cross(n, float3(0.13f, 0.98f, 0.17f)));
    float3 up = cross(side, n);
    return normalize(n - side * (a * amount) + up * (b * amount));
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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = saturate(length(d) / 1.42f);
    float angle = atan2(d.X, d.Y);
    float3 b = Bump(p, n, 7f, 1f);
    float3 eye = Eye(p);
    float face = saturate(abs(dot(b, eye)));
    float shine = RoomLight(reflect(-eye, Carve(b, uv, 1.2f)));

    float layers = Fbm3(float3(p.X * 3f, p.Y * 3f - t * 2f, p.Z * 3f), 2f);
    float film = face * 1.9f + layers * 1.7f + reach * 0.9f + t;
    float wave = 0.5f + 0.5f * sin(film * 6.2831853f);
    float4 pearl = Mix(Ramp(0.56f + wave * 0.14f), Ramp(wave * 0.5f), P.Sheen * 0.9f);
    float pleat = 0.72f + 0.28f * sin(angle * 62f);
    pearl = pearl * ((0.55f + 0.6f * Light(n)) * pleat) + Ramp(0.75f) * (pow(shine, 2.5f) * 0.4f);

    float line = smoothstep(0.12f, 0.34f, Edge(uv, 0.0014f)) * P.Carving;
    float4 rose = Ramp(1f) * (0.35f + shine * 1.05f);
    float4 color = Mix(pearl, rose, line);
    float sweep = pow(0.5f + 0.5f * sin((angle * 0.5f - t) * 6.2831853f), 16f);
    color = color + Ramp(0.76f) * (sweep * 0.4f) + Ramp(0.2f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.45f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    float wave = sin((p.X * 0.9f - t) * 6.2831853f) * 0.028f + sin((p.X * 2f + reach + t * 2f) * 6.2831853f) * 0.007f;
    return float3(0f, 0f, wave * reach * reach * P.Intensity);
}

== shell MoonsilkFanLightMotes add all | Light motes | Motas de luz
palette: #7de0dc #c8b4ff #ffc4de #fff2e6 #ffffff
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
    return n * 0.1f + float3(0f, 0.03f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 11f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.08f);
    float spark = 1f - 0.5f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.1f + s * 0.9f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
