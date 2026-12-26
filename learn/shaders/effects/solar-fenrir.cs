title: Solar Fenrir | Fenrir solar
model: wolf
loop: 4

== surface SolarFenrir | Fur and plasma | Pelaje y plasma
palette: #0c0604 #8a1e06 #ff6a12 #ffc64a #fffbe0
controls: Intensity=0.8 Intensity|Intensidad, Plasma=0.65 Plasma|Plasma, Horns=0.6 Horns|Cuernos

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
    float bone = smoothstep(0.35f, 0.55f, lum) * (1f - blue);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));
    float warp = Noise3(float3(p.X * 6f, p.Y * 6f - t * 3f, p.Z * 6f), 3f);
    float boil = Fbm3(float3(p.X * 12f + warp * 3f, p.Y * 12f - t * 6f, p.Z * 12f), 6f);

    float4 coat = Ramp(0.02f + lum * 0.2f) * (0.5f + shine) + Ramp(0.6f) * (pow(shine, 3f) * 0.22f);
    float vein = smoothstep(0.06f, 0.012f, abs(Noise3(p * 8f, 64f) - 0.5f));
    float pulse = 0.35f + 0.65f * pow(0.5f + 0.5f * sin((length(p - float3(0f, 0.15f, 0.4f)) * 1.3f - t * 2f) * 6.2831853f), 3f);
    coat = coat + Ramp(0.5f) * (vein * pulse * P.Plasma * 1.2f);
    float4 ash = Ramp(0.1f + lum * 0.42f) * (0.3f + 0.75f * Light(n)) + Ramp(0.62f) * (vein * pulse * 0.7f);
    float4 sun = Ramp(0.32f + boil * 0.7f) * (0.75f + boil * 0.55f);
    float4 color = Mix(Mix(coat, ash, bone), sun, blue * P.Plasma * 1.5f);

    float horn = smoothstep(0.54f, 0.78f, p.Y) * smoothstep(0.12f, 0.2f, abs(p.X + 0.08f));
    color = Mix(color, Ramp(0.3f + horn * 0.6f) * (0.7f + shine * 0.5f), horn * P.Horns * 1.5f);

    float4 made = color + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float breath = exp(-length(p - float3(0f, 0.1f, 0.35f)) * 5f);
    return n * (breath * 0.014f * (0.5f + 0.5f * sin(t * 12.566371f)) * P.Intensity);
}

== shell SolarFenrirFlameMane add all | Flame mane | Melena de fuego
palette: #1c0402 #b02a06 #ff7416 #ffc848 #fff6d0
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 4.8f, p.Y * 4f - t * 6f, p.Z * 4.8f), 6f);
    float f = Fbm3(float3(p.X * 8f + warp * 1.3f, p.Y * 4.8f - t * 6f, p.Z * 8f + warp), 6f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.46f, 0.72f, f) * smoothstep(-0.05f, 0.4f, p.Y) * side;
    float4 c = Ramp(0.22f + a * 0.45f);
    c.W = saturate(a * 0.95f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 6f, p.Z * 5f), 6f);
    return n * 0.025f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.22f * w * w, 0f) * (0.4f + P.Height);
}

== shell SolarFenrirEmbers add all | Embers | Pavesas
palette: #4a0c02 #e03a06 #ff8a1e #ffd070 #fff6dc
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
    return n * 0.1f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 8f, q.Z), 8f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
