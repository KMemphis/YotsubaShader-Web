title: Blossom Fox | Zorro de los cerezos
model: fox
loop: 6

== surface BlossomFox | Pearl and blossoms | Perla y cerezos
palette: #a83a6a #ff8ab0 #ffd6e2 #fff8f4 #f0b040
controls: Intensity=0.8 Intensity|Intensidad, Flowers=0.65 Flowers|Flores, Blush=0.6 Blush|Rubor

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

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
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
    float red = smoothstep(0.15f, 0.3f, tex.X - max(tex.Y, tex.Z));
    float green = smoothstep(0.03f, 0.1f, tex.Y - tex.X);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.4f)));
    float veil = Fbm3(float3(p.X * 3f, p.Y * 3f - t * 2f, p.Z * 3f), 2f);
    float blush = smoothstep(0.42f, 0.75f, veil + abs(p.Y - 0.05f) * 0.45f * P.Blush);
    float lit = 0.34f + 0.72f * Light(n) * (0.45f + lum * 0.65f);
    float4 fur = Mix(Ramp(0.74f), Ramp(0.32f), blush * 0.75f) * lit + Ramp(0.75f) * (pow(shine, 4f) * 0.22f);

    float2 f = Planar(p, n) * 6.5f;
    float turn = atan2(frac(f.Y) - 0.5f, frac(f.X) - 0.5f) + t * 1.25664f;
    float k = abs(frac(turn * 0.7957747f) - 0.5f) * 2f;
    float r = length(float2(frac(f.X) - 0.5f, frac(f.Y) - 0.5f));
    float id = Hash(float3(floor(f.X) + 40f, floor(f.Y) + 40f, 3f));
    float open = 0.75f + 0.25f * sin((t + id * 3f) * 6.2831853f);
    float shape = (0.22f + 0.2f * sqrt(k)) * open;
    float flower = smoothstep(shape, shape - 0.05f, r) * step(1f - P.Flowers * 0.75f, id) * smoothstep(0.1f, 0.4f, abs(p.Y - 0.35f) + 0.1f);
    float face = smoothstep(0.02f, 0.1f, p.Y) * smoothstep(0.2f, 0.3f, p.Z);
    float4 petal = Mix(Ramp(0.14f), Ramp(0.5f), smoothstep(0.05f, 0.3f, r)) * (0.6f + 0.55f * Light(n));
    petal = Mix(petal, Ramp(1f), smoothstep(0.1f, 0.05f, r));
    fur = Mix(fur, petal, flower * (1f - face));
    float eye = smoothstep(0.16f, 0.08f, lum) * face;
    fur = Mix(fur, Ramp(0.02f) * 0.5f, eye);
    float4 gold = Ramp(1f) * (0.3f + shine * 0.85f + Light(n) * 0.3f);
    float4 color = Mix(Mix(fur, gold, green), Ramp(0.05f) * (0.5f + 0.8f * Light(n)), red);

    float4 made = color + Ramp(0.3f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.7f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = sin((t + p.X + p.Y) * 6.2831853f);
    return n * (w * 0.006f * smoothstep(-0.55f, -0.4f, p.Y) * P.Intensity);
}

== shell BlossomFoxPetals normal all | Petals | Pétalos
palette: #d85a8a #ff8ab0 #ffb8cc #ffe0ea #fff6f9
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
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.9f, q.Y - t * 4f, q.Z), 4f, 0.08f + P.Amount * 0.15f);
    float4 c = Ramp(0.2f + s * 0.6f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
