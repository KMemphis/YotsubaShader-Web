title: Peacock Fan | Abanico real
model: fan
loop: 5

== surface PeacockFan | Peacock feathers | Plumas de pavo real
palette: #06183f #0c6f8c #1ec98a #f0b53a #fff3b8
controls: Intensity=0.8 Intensity|Intensidad, Eyes=0.7 Eyes|Ocelos, Sheen=0.6 Iridescence|Irisación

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

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = length(d) / 1.42f;
    float angle = atan2(d.X, d.Y);

    float row = floor(reach * 4.2f);
    float ry = frac(reach * 4.2f) - 0.5f;
    float count = 3.2f + row * 1.1f;
    float rx = frac(angle * count + row * 0.5f) - 0.5f;
    float wide = rx / count * reach * 6f;
    float e = length(float2(wide * 1.35f, (ry - 0.06f) * 1.05f));
    float wave = 0.5f + 0.5f * sin((reach * 1.2f + angle * 0.4f - t) * 6.2831853f);

    float barb = 0.5f + 0.5f * sin((ry * 26f - abs(rx) * 34f) + angle * 8f);
    float shine = RoomLight(reflect(-Eye(p), Carve(normalize(n + float3(rx * 0.7f, ry * 0.5f, 0f)), uv, 1.4f)));
    float tone = 0.26f + 0.24f * wave * P.Sheen + 0.16f * barb + shine * 0.08f;
    float4 color = Ramp(tone) * ((0.32f + 0.75f * barb) * (0.5f + shine * 0.9f));

    float gold = smoothstep(0.36f, 0.33f, e);
    float teal = smoothstep(0.27f, 0.25f, e);
    float blue = smoothstep(0.17f, 0.15f, e);
    float glow = smoothstep(0.09f, 0.02f, e);
    float4 eye = Ramp(0.76f + shine * 0.12f) * (0.45f + shine * 0.9f);
    eye = Mix(eye, Ramp(0.42f) * (0.7f + 0.6f * wave), teal);
    eye = Mix(eye, Ramp(0.04f) * 1.6f + Ramp(0.2f) * (shine * 0.5f), blue);
    eye = eye + Ramp(0.32f) * (glow * (0.8f + wave));
    color = Mix(color, eye, gold * P.Eyes);
    float line = smoothstep(0.1f, 0.3f, Edge(uv, 0.0014f));
    color = color + Ramp(0.85f) * (line * 0.22f * (0.4f + wave)) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.4f);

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
    return float3(0f, 0f, sin((p.X * 0.8f - t) * 6.2831853f) * 0.02f * reach * reach * P.Intensity);
}

== shell PeacockFanGoldenShimmer add all | Golden shimmer | Destello dorado
palette: #0c6f8c #1ec98a #8fe06a #ffd76a #ffffff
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
    return n * 0.08f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.08f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
