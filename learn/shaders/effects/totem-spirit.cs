title: Totem Spirit | Espíritu del tótem
model: wolf
loop: 5

== surface TotemSpirit | Carved jade | Jade tallado
palette: #04201c #0f6a54 #3fd8a0 #ffd268 #fffbe0
controls: Intensity=0.8 Intensity|Intensidad, Markings=0.65 Markings|Marcas, Jade=0.6 Translucency|Translucidez

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float blue = smoothstep(0.1f, 0.22f, tex.Z - tex.X);
    float3 c = Carve(n, uv, 1.4f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float face = saturate(abs(dot(c, Eye(p))));
    float cloud = Fbm3(float3(p.X * 4f, p.Y * 4f - t * 2f, p.Z * 4f) + Eye(p), 2f);

    float4 jade = Ramp(0.1f + cloud * 0.28f + lum * 0.22f) * (0.45f + 0.65f * Light(n)) + Ramp(0.5f) * ((1f - face) * (0.35f + cloud) * P.Jade);
    jade = jade + float4(0.9f, 1f, 0.95f, 1f) * (pow(shine, 5f) * 0.6f);

    float3 m = float3(abs(p.X), p.Y, p.Z);
    float field = Noise3(m * 5f + float3(7f, 7f, 7f), 64f);
    float mark = 1f - abs(frac(field * 5f) - 0.5f) * 2f;
    float line = smoothstep(0.86f, 0.93f, mark);
    float glow = smoothstep(0.6f, 0.92f, mark);
    float wave = 0.3f + 0.7f * pow(0.5f + 0.5f * sin((p.Y * 0.9f + field - t) * 6.2831853f), 3f);
    float4 color = jade * (1f - line * 0.6f) + Ramp(0.76f) * (line * wave * P.Markings * 1.7f) + Ramp(0.62f) * (glow * wave * P.Markings * 0.3f);
    color = Mix(color, Ramp(0.72f + 0.2f * cloud) * (0.5f + shine * 0.9f), blue);
    float eye = blue * smoothstep(0.32f, 0.38f, p.Y) * smoothstep(0.45f, 0.55f, p.Z);
    color = color + Ramp(1f) * (eye * 0.8f);

    float4 made = color + Ramp(0.52f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.85f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.007f * sin((p.Y * 1.2f - t) * 6.2831853f) * P.Intensity);
}

== shell TotemSpiritWindRibbons add all | Wind ribbons | Cintas de viento
palette: #04302a #12907a #4af0b8 #c8ffd8 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Amount=0.6 Amount|Cantidad

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f) - 0.5f;

    float a = abs(frac((p.Y + p.X * 0.6f + w * 0.35f) * 2.6f) - 0.5f);
    float b = abs(frac((p.Y - p.Z * 0.7f - w * 0.45f) * 2.08f + 0.3f) - 0.5f);
    float lit = 0.45f + 0.55f * sin((p.Y * 1.5f + w - t * 2f) * 6.2831853f);
    float s = (exp(-a * 80f) + exp(-b * 80f)) * (0.3f + saturate(lit)) * P.Amount * 1.4f * smoothstep(0.75f, 0.45f, p.Z);
    float4 c = Ramp(0.35f + s * 0.45f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.07f * (0.7f + 0.5f * sin((p.Y * 2f - t) * 6.2831853f)));
}

== shell TotemSpiritFireflies add all | Fireflies | Luciérnagas
palette: #1a7a4a #6fe07a #ffe068 #fff0a8 #ffffff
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
    return n * 0.12f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 12f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.7f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.4f + s * 0.5f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
