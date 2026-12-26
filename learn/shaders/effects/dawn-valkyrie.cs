title: Dawn Valkyrie | Valquiria del alba
model: dancer
loop: 5

== surface DawnValkyrie | Dawn | Alba
palette: #3f22b8 #e03c8c #ff7a34 #ffcc66 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Feathers=0.6 Feathers|Plumas, Radiance=0.6 Radiance|Resplandor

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
    float cloud = Fbm3(float3(p.X * 2.5f, p.Y * 2.5f - t * 2f, p.Z * 2.5f), 2f);

    float2 g = float2(p.X * 0.8f + p.Z * 0.6f, p.Y);
    float row = floor(g.Y * 11f);
    float fx = abs(frac(g.X * 8f + row * 0.5f) - 0.5f);
    float fy = frac(g.Y * 11f);
    float tip = smoothstep(0.02f, 0.14f, fy - fx * fx * 2.6f);
    float vane = 0.65f + 0.35f * sin((fy * 3f + fx * 9f) * 6.2831853f);
    float wave = pow(0.5f + 0.5f * sin((p.Y * 0.8f - t) * 6.2831853f), 3f);

    float tone = saturate(0.3f + (cloud - 0.5f) * 0.55f + p.Y * 0.5f);
    float4 robe = Ramp(tone) * (0.3f + 0.85f * Light(n)) * (0.55f + lum * 0.7f);
    robe = robe + Ramp(0.72f) * ((1f - tip) * 0.14f * P.Feathers + tip * vane * wave * 0.28f * P.Feathers);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float4 gold = Mix(Ramp(0.66f), Ramp(0.98f), 0.1f + shine * 0.9f) * (0.3f + shine * 0.95f);
    float line = smoothstep(0.1f, 0.3f, Edge(uv, 0.0013f));
    float4 color = Mix(robe, gold, metal) + Ramp(0.78f) * (line * (0.12f + wave) * P.Radiance * 0.75f);
    float skin = Skin(tex) * smoothstep(0.5f, 0.6f, p.Y);
    float4 face = tex * float4(1.16f, 1f, 0.94f, 1f) * (Light(n) * 1.55f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.35f);
    color = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.55f * P.Radiance * 1.4f);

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
    float sway = sin((t + p.Y * 0.8f) * 6.2831853f) * 0.018f + sin((t * 2f + p.X * 1.6f) * 6.2831853f) * 0.006f;
    return float3(sway, 0f, sway * 0.6f) * (hem * P.Intensity);
}

== shell DawnValkyrieRadiance add back | Radiance | Resplandor
palette: #2a0a5a #a02a80 #ff6a3a #ffc870 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 7f, p.Y * 4.9f - t * 4f, p.Z * 7f), 4f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2.2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.2f + a * 0.4f);
    c.W = saturate(a * 0.6f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.055f * (0.5f + w)) + float3(0f, 0.04f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell DawnValkyrieLooseFeathers add all | Loose feathers | Plumas sueltas
palette: #a86ad0 #ff9ab0 #ffd0a0 #fff0d8 #ffffff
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
    return n * 0.13f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 10f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.9f, q.Y - t * 4f, q.Z), 4f, 0.08f + P.Amount * 0.1f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
