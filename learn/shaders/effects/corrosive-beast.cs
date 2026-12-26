title: Corrosive Beast | Bestia corrosiva
model: beast
loop: 4

== surface CorrosiveBeast | Radioactive slime | Limo radiactivo
palette: #0a1204 #2f5a0a #8fe01a #dfff5a #fdffe6
controls: Intensity=0.8 Intensity|Intensidad, Slime=0.65 Slime|Limo, Bubbles=0.6 Bubbles|Burbujas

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

float3 Voro(float3 q)
{
    float3 c = floor(q);
    float3 f = q - c;
    float near = 9f;
    float next = 9f;
    float id = 0f;
    for (int i = 0; i < 27; i++)
    {
        int zi = i / 9;
        int yi = (i - zi * 9) / 3;
        int xi = i - zi * 9 - yi * 3;
        float3 o = float3(xi - 1f, yi - 1f, zi - 1f);
        float3 k = c + o;
        float h = Hash(k);
        float3 d = o + float3(h, frac(h * 57.31f), frac(h * 113.7f)) * 0.86f + float3(0.07f, 0.07f, 0.07f) - f;
        float dist = dot(d, d);
        if (dist < near)
        {
            next = near;
            near = dist;
            id = frac(h * 91.17f);
        }
        else if (dist < next) next = dist;
    }
    near = sqrt(near);
    return float3(near, sqrt(next) - near, id);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float Coat(float3 p, float t)
{
    float drip = Noise3(float3(p.X * 9f, p.Y * 2.2f + t * 2f, p.Z * 9f), 2f);
    float blob = Noise3(float3(p.X * 4f, p.Y * 4f + t * 2f, p.Z * 4f), 2f);
    return drip * 0.6f + blob * 0.4f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float coat = Coat(p, t);
    float level = lerp(0.72f, 0.36f, P.Slime);
    float wet = smoothstep(level, level + 0.05f, coat);
    float lip = exp(-abs(coat - level - 0.02f) * 34f);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float4 armor = Ramp(0.03f + lum * 0.3f) * (0.5f + shine) + Ramp(0.6f) * (pow(shine, 3f) * 0.2f);

    float3 cell = Voro(float3(p.X * 11f, p.Y * 11f, p.Z * 11f));
    float life = frac(cell.Z * 7f + t * 2f);
    float size = 0.42f * life * step(life, 0.9f) * P.Bubbles * step(0.35f, cell.Z);
    float bubble = smoothstep(size, size - 0.05f, cell.X) * step(0.05f, size);
    float skin = exp(-abs(cell.X - size) * 26f) * step(0.05f, size);

    float3 b = Bump(p, n, 9f, 0.9f);
    float gloss = RoomLight(reflect(-Eye(p), b));
    float thick = saturate((coat - level) * 4f);
    float4 slime = Ramp(0.2f + thick * 0.32f + lum * 0.25f) * (0.3f + 0.62f * Light(b)) + Ramp(0.95f) * (pow(gloss, 5f) * 0.6f);
    slime = slime + Ramp(0.62f) * (bubble * 0.3f) + Ramp(0.85f) * (skin * 0.4f);
    float4 color = Mix(armor + Ramp(0.42f) * (lip * 0.7f), slime, wet);
    float pool = smoothstep(0f, -0.5f, p.Y);
    color = color + Ramp(0.5f) * (pool * 0.28f * (0.8f + 0.2f * sin(t * 12.566371f)) + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.7f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float coat = Coat(p, t);
    float level = lerp(0.72f, 0.36f, P.Slime);
    float fat = smoothstep(level, level + 0.15f, coat);
    return (n * 0.02f + float3(0f, -0.02f, 0f)) * (fat * P.Intensity);
}

== shell CorrosiveBeastFumes add all | Fumes | Vapores
palette: #0a1a04 #3a7a0c #9ff01e #e2ff6a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3.6f, p.Y * 3f - t * 4f, p.Z * 3.6f), 4f);
    float f = Fbm3(float3(p.X * 6f + warp * 1.3f, p.Y * 3.6f - t * 4f, p.Z * 6f + warp), 4f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.52f, 0.78f, f) * smoothstep(-1f, -0.9f, p.Y) * side;
    float4 c = Ramp(0.2f + a * 0.35f);
    c.W = saturate(a * 0.6f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 4f, p.Z * 5f), 4f);
    return n * 0.03f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.16f * w * w, 0f) * (0.4f + P.Height);
}
