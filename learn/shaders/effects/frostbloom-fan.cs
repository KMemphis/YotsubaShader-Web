title: Frostbloom Fan | Abanico de escarcha
model: fan
loop: 5

== surface FrostbloomFan | Frost bloom | Flor de escarcha
palette: #071a3a #1f6fb8 #7fd0f5 #d9f6ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Bloom=0.65 Growth|Crecimiento, Shine=0.6 Shine|Brillo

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

float Fern(float angle, float reach)
{
    float blade = frac(angle * 5.2f) - 0.5f;
    float side = abs(blade);
    float stem = smoothstep(0.035f, 0.005f, side);
    float branch = abs(frac(reach * 15f - side * 5f) - 0.5f);
    float twig = abs(frac(reach * 52f + side * 30f) - 0.5f);
    float a = smoothstep(0.13f, 0.02f, branch) * smoothstep(0.48f, 0.1f, side);
    float b = smoothstep(0.2f, 0.04f, twig) * smoothstep(0.3f, 0.05f, branch) * smoothstep(0.5f, 0.2f, side);
    return saturate(stem + a * 0.85f + b * 0.6f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = saturate(length(d) / 1.42f);
    float angle = atan2(d.X, d.Y);
    float grow = lerp(0.2f, 1.15f, P.Bloom) + 0.07f * sin(t * 6.2831853f);
    float grown = smoothstep(grow, grow - 0.22f, reach + (Noise3(p * 12f, 64f) - 0.5f) * 0.25f);
    float fern = Fern(angle, reach) * grown;

    float3 c = Carve(n, uv, 2f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float deep = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 2f, p.Z * 5f), 2f);
    float line = smoothstep(0.08f, 0.24f, Edge(uv, 0.0015f));
    float4 ice = Ramp(0.1f + deep * 0.32f + reach * 0.16f) * (0.6f + shine * 0.6f) + Ramp(0.7f) * (pow(shine, 3f) * P.Shine * 0.7f);
    ice = ice + Ramp(0.75f) * (line * 0.32f);
    float sweep = pow(0.5f + 0.5f * sin((reach - t) * 6.2831853f), 10f);
    float4 color = Mix(ice, Ramp(0.92f), fern * 0.82f) + Ramp(0.8f) * (fern * sweep * 0.6f);
    float rime = smoothstep(0.78f, 1f, reach + (Noise3(p * 26f, 64f) - 0.5f) * 0.3f);
    color = Mix(color, Ramp(0.97f), rime * 0.8f);
    float3 g = floor(p * 60f);
    float glint = step(0.985f, Hash(g)) * pow(0.5f + 0.5f * sin((t * 2f + Hash(g + float3(7f, 0f, 0f))) * 6.2831853f), 8f);

    float4 made = color + Ramp(1f) * glint;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    float sway = sin((frac(P.Phase) + p.X * 0.3f) * 6.2831853f) * 0.012f;
    float spike = pow(Noise3(p * 14f, 64f), 3f) * 0.07f * smoothstep(0.75f, 1f, reach);
    return (float3(0f, 0f, sway * reach) + float3(p.X, p.Y + 0.62f, 0f) * spike) * P.Intensity;
}

== shell FrostbloomFanColdMist normal all | Cold mist | Neblina fría
palette: #1b4a80 #5fa6d8 #a8dcf5 #e2f7ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Density=0.6 Density|Densidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f);
    float f = Fbm3(float3(p.X * 5f + warp * 1.6f, p.Y * 4f - t * 3f, p.Z * 5f + warp), 3f);
    float facing = abs(dot(n, Eye(p)));
    float a = smoothstep(0.5f, 0.8f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(-0.2f, 0.4f, p.Y);
    float4 c = Ramp(0.3f + f * 0.5f);
    c.W = saturate(a * 0.35f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 3f, p.Z * 3.5f), 3f);
    return n * (0.04f * (0.4f + w)) + float3(0f, -0.1f * w * w, 0f);
}

== shell FrostbloomFanSnow add all | Snow | Copos
palette: #1f6fb8 #7fd0f5 #bfeaff #e9faff #ffffff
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
    return n * 0.12f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y + t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.5f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.6f + s * 0.4f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
