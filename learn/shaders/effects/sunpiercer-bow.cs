title: Sunpiercer Bow | Arco Perforasoles
model: bow
loop: 3

== surface SunpiercerBow | Sunforged gold | Oro solar
palette: #3a1204 #c4500a #ffa21f #ffd98a #fffaf0
controls: Intensity=0.8 Intensity|Intensidad, Flow=0.65 Energy|Energía, Enamel=0.6 Enamel|Esmalte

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
    float leaf = smoothstep(0.02f, 0.1f, tex.Y - tex.X * 0.95f);
    float side = abs(p.Y);
    float3 c = Carve(n, uv, 2.4f);
    float shine = RoomLight(reflect(-Eye(p), c));

    float plate = smoothstep(0.42f, 0.55f, Noise3(float3(p.X * 6f, p.Y * 5f + p.Z * 3f, p.Z * 6f), 64f) + (lum - 0.3f) * 0.6f);
    float4 gold = Ramp(0.4f + shine * 0.32f) * (0.28f + shine * 1.05f);
    float4 white = Ramp(0.96f) * (0.42f + shine * 0.7f);
    float4 color = Mix(gold, white, plate * P.Enamel);
    color = Mix(color, Ramp(0.55f) * (0.4f + shine), leaf);

    float warp = Noise3(float3(p.X * 9f, side * 8f + t * 4f, p.Z * 9f), 4f);
    float run = frac(side * 1.6f + t * 2f + warp * 0.18f);
    float beam = pow(run, 7f);
    float groove = 1f - smoothstep(0.1f, 0.3f, lum);
    float veins = smoothstep(0.075f, 0.02f, abs(Noise3(float3(p.X * 14f, p.Y * 7f, p.Z * 14f), 64f) - 0.5f));
    color = color + Ramp(0.5f) * ((groove * 0.7f + veins * 0.6f) * P.Flow * (0.3f + beam)) + Ramp(0.78f) * (beam * (0.25f + veins) * P.Flow * 0.9f);
    color = color + Ramp(0.45f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2f) * 0.75f);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, side);
    color = Mix(color, Ramp(0.82f + 0.18f * beam) * 1.15f, cord);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.3f, abs(p.Y));
    return (float3(sin(t * 37.69911f) * 0.006f * cord, 0f, 0f) + n * 0.002f) * P.Intensity;
}

== shell SunpiercerBowFlare add all | Flare | Llamarada
palette: #2a0402 #c23206 #ff8a18 #ffd268 #fff6da
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 5.4f, p.Y * 4.5f - t * 7f, p.Z * 5.4f), 7f);
    float f = Fbm3(float3(p.X * 9f + warp * 1.3f, p.Y * 5.4f - t * 7f, p.Z * 9f + warp), 7f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.42f, 0.68f, f) * smoothstep(-1f, -0.9f, p.Y) * side;
    float4 c = Ramp(0.25f + a * 0.45f);
    c.W = saturate(a) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 7f, p.Z * 5f), 7f);
    return n * 0.02f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.2f * w * w, 0f) * (0.4f + P.Height);
}

== shell SunpiercerBowSparks add all | Sparks | Chispas
palette: #3a0c02 #c23a06 #ff8a1e #ffd070 #fff6dc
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
    return n * 0.09f + float3(0f, 0.03f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 9f, q.Z), 9f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
