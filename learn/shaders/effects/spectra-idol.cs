title: Spectra Idol | Ídolo espectral
model: runner
loop: 4

== surface SpectraIdol | Holographic outfit | Traje holográfico
palette: #38e0ff #7a8bff #ff7ad0 #ffd76a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Foil=0.65 Foil|Holografía, Beat=0.65 Beat|Ritmo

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

float Skin(float4 c)
{
    float warm = smoothstep(0.015f, 0.07f, c.X - c.Z) * smoothstep(-0.005f, 0.03f, c.X - c.Y);
    float light = smoothstep(0.32f, 0.5f, c.X) * smoothstep(0.62f, 0.45f, (c.X - c.Z) / max(c.X, 0.01f));
    return warm * light;
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float3 eye = Eye(p);
    float3 c = Carve(n, uv, 1.4f);
    float3 r = reflect(-eye, c);
    float shine = RoomLight(r);

    float foil = frac((r.X * 0.7f + r.Y * 0.9f + p.Y * 0.5f) * 1.3f + t);
    float4 rainbow = Ramp(0.76f * abs(foil * 2f - 1f));
    float white = smoothstep(0.34f, 0.6f, lum);
    float4 cloth = Mix(rainbow * (0.12f + 0.3f * lum + shine * 0.5f * P.Foil), Ramp(1f) * (0.4f + 0.55f * Light(n)) + rainbow * (0.28f * P.Foil), white);
    cloth = cloth + rainbow * (pow(shine, 2f) * 0.6f * P.Foil);

    float2 g = Planar(p, n);
    float bar = floor(g.X * 13f);
    float high = 0.5f + 0.5f * sin((t * floor(1f + 3f * Hash(float3(bar + 60f, 2f, 7f))) + Hash(float3(bar + 60f, 5f, 1f))) * 6.2831853f);
    float band = frac(p.Y * 2.2f + 0.2f);
    float on = step(band, high * 0.85f) * step(0.2f, abs(frac(g.X * 13f) - 0.5f) * -1f + 0.62f) * step(0.35f, frac(p.Y * 34f));
    cloth = cloth + rainbow * (on * (1f - white) * P.Beat * 1.5f * smoothstep(-0.28f, -0.34f, p.Y));
    float lineArt = smoothstep(0.14f, 0.34f, Edge(uv, 0.0013f));
    cloth = cloth + rainbow * (lineArt * 0.2f) + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.7f);
    float skin = Skin(tex);
    float4 body = tex * (Light(n) * 1.25f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.3f);

    float4 made = Mix(cloth, body, skin);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.0035f * sin((t * 2f + p.Y) * 6.2831853f) * P.Intensity);
}

== shell SpectraIdolGlitter add all | Glitter | Brillantina
palette: #38e0ff #7a8bff #ff7ad0 #ffe08a #ffffff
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
    return n * 0.11f + float3(0f, 0.03f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.14f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.05f + s * 0.95f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
