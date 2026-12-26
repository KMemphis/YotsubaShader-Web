title: Silver Moonwolf | Lobo de luna
model: wolf
loop: 6

== surface SilverMoonwolf | Moon silver | Plata lunar
palette: #0a1230 #3a5296 #9ab6ee #e6eeff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Silver=0.65 Silver|Plata, Flow=0.6 Inner light|Luz interior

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
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float blue = smoothstep(0.1f, 0.22f, tex.Z - tex.X);
    float bone = smoothstep(0.35f, 0.55f, lum) * (1f - blue);
    float3 c = Bump(p, Carve(n, uv, 1.6f), 34f, 0.35f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float flow = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 3f, p.Z * 5f), 3f);
    float run = smoothstep(0.5f, 0.72f, flow);

    float4 fur = Ramp(0.08f + lum * 0.6f) * (0.28f + 0.55f * Light(n)) + Ramp(0.9f) * (pow(shine, 1.8f) * P.Silver * 1.15f);
    fur = fur + Ramp(0.42f) * (run * P.Flow * 0.55f);
    float4 pearl = Ramp(0.6f + shine * 0.3f) * (0.3f + 0.5f * Light(n) + shine * 0.45f);
    float4 color = Mix(fur, pearl, bone * 0.85f);

    float3 d = p * 5f + Eye(p) * 0.8f;
    float inner = Fbm3(float3(d.X * 1.6f, d.Y * 1.6f - t * 2f, d.Z * 1.6f), 2f);
    float4 stone = Ramp(0.3f + inner * 0.62f) * (0.55f + shine * 0.6f) + Ramp(1f) * (pow(shine, 5f) * 0.6f + smoothstep(0.58f, 0.75f, inner) * 0.5f);
    color = Mix(color, stone, blue);
    float eye = blue * smoothstep(0.32f, 0.38f, p.Y) * smoothstep(0.45f, 0.55f, p.Z);
    color = color + Ramp(0.9f) * (eye * (0.7f + 0.3f * sin(t * 6.2831853f)));
    float horn = smoothstep(0.52f, 0.62f, p.Y) * smoothstep(0.12f, 0.2f, abs(p.X + 0.08f));
    color = Mix(color, Ramp(0.5f + shine * 0.4f) * (0.2f + shine), horn);

    float4 made = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.85f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 2f, p.Z * 4f), 2f) - 0.5f;
    return n * (w * 0.012f * P.Intensity);
}

== shell SilverMoonwolfLunarAura add back | Lunar aura | Aura lunar
palette: #0a1a50 #2f52c0 #7aa4ff #d0e0ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 3f, p.Z * 5f), 3f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.8f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.38f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell SilverMoonwolfMoondust add all | Moondust | Polvo de luna
palette: #2f52c0 #7aa4ff #b8ccff #eef3ff #ffffff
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
    return n * 0.11f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.09f);
    float spark = 1f - 0.6f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.35f + s * 0.6f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
