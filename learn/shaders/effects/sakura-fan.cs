title: Sakura Fan | Abanico de sakura
model: fan
loop: 6

== surface SakuraFan | Cherry blossom | Flor de cerezo
palette: #3a0f2e #b8386a #ff8fb4 #ffe0ea #ffcf6e
controls: Intensity=0.8 Intensity|Intensidad, Petals=0.65 Blossoms|Flores, Gold=0.6 Gold|Oro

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float Flower(float2 q, float turn)
{
    float a = atan2(q.Y, q.X) + turn;
    float r = length(q);
    float k = abs(frac(a * 0.7957747f) - 0.5f) * 2f;
    float shape = 0.24f + 0.2f * sqrt(k) - 0.05f * smoothstep(0.82f, 1f, k);
    return smoothstep(shape, shape - 0.05f, r) * (0.62f + 0.38f * smoothstep(0f, 0.3f, r));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = length(d) / 1.42f;
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));
    float mist = Fbm3(float3(p.X * 2.5f, p.Y * 2.5f - t * 2f, p.Z * 2.5f), 2f);
    float4 color = Ramp(0.08f + reach * 0.3f + mist * 0.18f) * (0.55f + shine * 0.55f);

    float twig = abs(Noise3(float3(p.X * 3f, p.Y * 3f, 4f), 64f) - 0.5f);
    color = Mix(color, Ramp(0.02f) * 0.8f, smoothstep(0.022f, 0.01f, twig) * 0.9f);
    for (int i = 0; i < 3; i++)
    {
        float size = 4.4f + i * 2.3f;
        float2 q = float2(p.X * size + 0.16f * sin((p.Y * 0.6f + t) * 6.2831853f), p.Y * size + i * 5.3f + 0.12f * sin((p.X + t) * 6.2831853f));
        float h = Hash(float3(floor(q.X) + 40f, floor(q.Y) + 40f, i * 9f));
        float2 f = float2(frac(q.X) - 0.5f, frac(q.Y) - 0.5f);
        float bloom = Flower(f, h * 6f + sin(t * 6.2831853f) * 0.25f) * step(0.45f, P.Petals * 0.9f + 0.12f - i * 0.05f);
        float heart = smoothstep(0.09f, 0.04f, length(f));
        float4 petal = Ramp(0.5f + 0.24f * smoothstep(0.05f, 0.32f, length(f))) * (0.72f + 0.35f * shine);
        color = Mix(color, Mix(petal, Ramp(1f), heart), bloom * (1f - i * 0.22f));
    }
    float line = smoothstep(0.09f, 0.26f, Edge(uv, 0.0014f)) * P.Gold;
    color = Mix(color, Ramp(1f) * (0.4f + shine * 0.95f), line * 0.8f);
    float sweep = pow(0.5f + 0.5f * sin((reach + p.X * 0.3f - t) * 6.2831853f), 14f);

    float4 made = color + Ramp(0.8f) * (sweep * 0.3f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.4f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    return float3(0f, 0f, sin((p.X * 0.7f - t) * 6.2831853f) * 0.024f * reach * reach * P.Intensity);
}

== shell SakuraFanPetalsInTheWind normal all | Petals in the wind | Pétalos al viento
palette: #b8386a #ff8fb4 #ffb8cf #ffe0ea #fff6f9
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
    return n * 0.16f + float3(0f, 0.05f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 9f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.9f, q.Y - t * 4f, q.Z), 4f, 0.08f + P.Amount * 0.16f);
    float4 c = Ramp(0.35f + s * 0.45f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
