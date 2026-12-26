title: Porcelain Dynasty | Dinastía de porcelana
model: dancer
loop: 6

== surface PorcelainDynasty | Blue porcelain | Porcelana azul
palette: #0a1a66 #2f62d0 #f2f0ea #e2a838 #fffaf0
controls: Intensity=0.8 Intensity|Intensidad, Pattern=0.65 Pattern|Dibujo, Gold=0.65 Gold|Oro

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
    float warm = saturate((tex.X - tex.Z) * 5f);
    float metal = smoothstep(0.25f, 0.6f, warm * 0.8f + smoothstep(0.35f, 0.6f, lum) * 0.6f);

    float field = Noise3(float3(p.X * 5f, p.Y * 5f - t * 2f, p.Z * 5f), 2f) * 0.7f + Noise3(float3(p.X * 11f, p.Y * 11f - t * 4f, p.Z * 11f), 4f) * 0.3f;
    float curl = abs(frac(field * 5f) - 0.5f) * 2f;
    float stroke = smoothstep(0.66f, 0.86f, curl);
    float wash = smoothstep(0.3f, 0.95f, curl) * smoothstep(0.42f, 0.62f, field);
    float dark = smoothstep(0.1f, 0.03f, lum);
    float blue = saturate(max(stroke, dark * 0.75f)) * P.Pattern * 1.4f;

    float shine = RoomLight(reflect(-Eye(p), n));
    float4 white = Mix(Ramp(0.5f) * 0.95f, Ramp(0.3f), wash * 0.45f);
    float4 glaze = Mix(white, Ramp(0.05f + 0.15f * stroke), saturate(blue)) * (0.42f + 0.62f * Light(n));
    glaze = glaze + float4(0.9f, 0.95f, 1f, 1f) * (pow(shine, 4f) * 0.55f + pow(1f - saturate(abs(dot(n, Eye(p)))), 3.4f) * 0.3f);

    float gleam = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float4 gold = Ramp(0.72f + gleam * 0.2f) * (0.26f + gleam * 1.05f);
    float sweep = exp(-abs(frac(p.Y * 0.5f + p.X * 0.2f - t) - 0.5f) * 24f);
    float line = smoothstep(0.14f, 0.36f, Edge(uv, 0.0013f));
    float4 color = Mix(glaze, gold, saturate(metal + line * 0.7f) * lerp(0.7f, 1f, P.Gold)) + Ramp(0.95f) * (sweep * (0.1f + metal * 0.5f));
    float skin = Skin(tex) * smoothstep(0.5f, 0.6f, p.Y);
    float4 face = tex * float4(1.16f, 1f, 0.94f, 1f) * (Light(n) * 1.5f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.25f);

    float4 made = Mix(color, face, skin);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float hem = smoothstep(0.1f, -0.5f, p.Y) * smoothstep(-0.95f, -0.6f, p.Y);
    float sway = sin((t + p.Y * 0.8f) * 6.2831853f) * 0.013f;
    return float3(sway, 0f, sway * 0.6f) * (hem * P.Intensity);
}

== shell PorcelainDynastyGoldenMotes add all | Golden motes | Motas doradas
palette: #1a3a9a #4a86e8 #ffd06a #ffe8b0 #ffffff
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
    float3 q = (p + Away(p, n)) * 12f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.08f);
    float spark = 1f - 0.6f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.4f + s * 0.55f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
