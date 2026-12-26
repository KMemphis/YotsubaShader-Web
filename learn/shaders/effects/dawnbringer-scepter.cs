title: Dawnbringer Scepter | Cetro del alba
model: staff
loop: 4

== surface DawnbringerScepter | Ivory, gold and sun | Marfil, oro y sol
palette: #5a1c04 #e06a0c #ffb638 #ffe9b0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Sun=0.7 Sun|Sol, Light=0.6 Sacred light|Luz sagrada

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
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float r = length(q);
    float along = (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    float orb = smoothstep(0.115f, 0.1f, r);
    float lum = Lum(uv);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2.2f)));
    float line = smoothstep(0.06f, 0.2f, Edge(uv, 0.0015f));

    float spiral = 0.5f + 0.5f * sin((along * 9f + atan2(p.Z, q.X * 0.829f - q.Y * 0.559f) * 0.3183099f) * 6.2831853f);
    float ivory = smoothstep(0.35f, 0.65f, spiral) * smoothstep(0.86f, 0.8f, along);
    float4 gold = Ramp(0.42f + shine * 0.26f) * (0.25f + shine * 1.1f);
    float4 bone = Ramp(0.82f) * (0.36f + 0.4f * Light(n) + shine * 0.35f);
    float4 color = Mix(gold, bone, ivory);
    float fall = pow(0.5f + 0.5f * sin((along * 2f + t) * 6.2831853f), 4f);
    color = color + Ramp(0.6f) * (line * (0.12f + fall) * P.Light * 0.85f);

    float warp = Fbm3(float3(q.X * 16f, q.Y * 16f - t * 4f, q.Z * 16f), 4f);
    float boil = Fbm3(float3(q.X * 34f + warp * 4f, q.Y * 34f - t * 8f, q.Z * 34f + warp * 3f), 8f);
    float4 sun = Ramp(0.3f + boil * 0.75f) * (0.85f + 0.4f * boil) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.5f) * 0.8f * P.Sun);
    color = Mix(color, sun, orb);
    float lit = smoothstep(0.5f, 0.1f, r) * (1f - orb);
    color = color + Ramp(0.45f) * (lit * P.Sun * (0.4f + 0.12f * sin(t * 12.566371f))) + Ramp(0.65f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.5f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float orb = smoothstep(0.115f, 0.1f, length(q));
    float boil = Noise3(float3(q.X * 26f, q.Y * 26f - t * 6f, q.Z * 26f), 6f);
    return n * (orb * (0.02f + 0.02f * boil) * P.Intensity);
}

== shell DawnbringerScepterSunRays add back | Sun rays | Rayos de sol
palette: #3a1002 #d85a08 #ffa828 #ffe08a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 8f, p.Y * 5.6f - t * 5f, p.Z * 8f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.5f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.2f + a * 0.4f);
    c.W = saturate(a * 1.1f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.07f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell DawnbringerScepterSunMotes add all | Sun motes | Motas de sol
palette: #7a2a04 #ff8a18 #ffc548 #ffe9a8 #ffffff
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
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
