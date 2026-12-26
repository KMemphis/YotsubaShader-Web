title: Ink Tiger | Tigre de tinta
model: tiger
loop: 6

== surface InkTiger | Living ink | Tinta viva
palette: #0c0d14 #3c4358 #a9aebb #efe6d2 #e8a93a
controls: Intensity=0.8 Intensity|Intensidad, Bleed=0.55 Bleed|Sangrado, Gold=0.6 Gold leaf|Pan de oro

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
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

float3 Facet(float3 n, float id, float amount)
{
    float3 tilt = float3(frac(id * 17.13f) - 0.5f, frac(id * 41.7f) - 0.5f, frac(id * 73.9f) - 0.5f);
    return normalize(n + tilt * amount);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float swim = Fbm3(float3(p.X * 6f, p.Y * 6f - t * 3f, p.Z * 6f), 3f) - 0.5f;
    float2 drift = float2(swim, Noise3(p * 9f, 64f) - 0.5f) * (0.012f * P.Bleed);
    float lum = Lum(uv + drift);
    float wide = (Lum(uv + drift * 2f + float2(0.006f, 0f)) + Lum(uv + drift * 2f - float2(0.006f, 0f)) + Lum(uv + drift * 2f + float2(0f, 0.006f))) / 3f;

    float fiber = Fbm3(float3(p.X * 40f, p.Y * 12f, p.Z * 40f), 64f);
    float4 paper = Ramp(0.75f) * (0.86f + fiber * 0.18f);
    float shade = 1f - Light(n);
    float wash = smoothstep(0.05f, 0.42f, shade + (fiber - 0.5f) * 0.3f + swim * 0.35f);
    float4 color = Mix(paper, Ramp(0.42f) * 1.05f, wash * 0.75f);
    color = Mix(color, Ramp(0.22f), smoothstep(0.45f, 0.62f, shade + swim * 0.3f) * 0.8f);
    float bleed = 1f - smoothstep(0.3f, 0.72f, wide + (fiber - 0.5f) * 0.25f);
    float brush = 1f - smoothstep(0.36f, 0.5f, lum + (fiber - 0.5f) * 0.22f);
    float dry = smoothstep(0.72f, 0.5f, Noise3(float3(p.X * 60f, p.Y * 60f, p.Z * 9f), 64f));
    color = Mix(color, Ramp(0.25f), bleed * 0.8f);
    color = Mix(color, Ramp(0.02f), brush * (0.75f + 0.25f * dry));
    color = Mix(color, Ramp(0f), smoothstep(0.5f, 0.75f, pow(1f - saturate(abs(dot(n, Eye(p)))), 1.4f)) * 0.85f);

    float3 cell = Voro(p * 30f);
    float leaf = step(0.82f, cell.Z) * smoothstep(0.5f, 0.6f, Noise3(p * 5f, 64f)) * smoothstep(0.02f, 0.07f, cell.Y) * P.Gold;
    float shine = RoomLight(reflect(-Eye(p), Facet(n, cell.Z * 9f, 0.8f)));
    float pass = pow(0.5f + 0.5f * sin((t + p.Z * 0.5f + cell.Z * 3f) * 6.2831853f), 4f);
    color = Mix(color, Ramp(1f) * (0.45f + shine * 0.9f + pass * 0.5f), leaf);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * ((Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f) - 0.5f) * 0.014f * P.Intensity);
}

== shell InkTigerInkWash normal all | Ink wash | Aguada
palette: #15171f #3a4153 #7d8597 #b9bfca #efe6d2
controls: Intensity=0.8 Intensity|Intensidad, Density=0.6 Density|Densidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3f, p.Y * 3f - t * 4f, p.Z * 3f), 4f);
    float f = Fbm3(float3(p.X * 6f + warp * 1.6f, p.Y * 4.8f - t * 4f, p.Z * 6f + warp), 4f);
    float facing = abs(dot(n, Eye(p)));
    float a = smoothstep(0.5f, 0.8f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(-1f, -0.9f, p.Y);
    float4 c = Ramp(0.15f + f * 0.45f);
    c.W = saturate(a * 0.8f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 4f, p.Z * 3.5f), 4f);
    return n * (0.05f * (0.4f + w)) + float3(0f, 0.14f * w * w, 0f);
}
