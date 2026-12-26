title: Havoc Pilot | Piloto del caos
model: runner
loop: 4

== surface HavocPilot | Dark tide | Marea oscura
palette: #07020a #4a0a3a #e81a7a #ff7ab0 #fff0f6
controls: Intensity=0.8 Intensity|Intensidad, Tide=0.6 Tide|Marea, Bloom=0.65 Blooms|Flores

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
    float shine = RoomLight(reflect(-Eye(p), Bump(p, n, 10f, 0.5f)));
    float warp = Fbm3(float3(p.X * 4f, p.Y * 4f - t * 2f, p.Z * 4f), 2f);
    float level = lerp(-0.75f, 0.75f, P.Tide) + 0.14f * sin(t * 6.2831853f) + (warp - 0.5f) * 0.9f;
    float gap = level - p.Y;
    float dark = smoothstep(-0.008f, 0.012f, gap);
    float lip = exp(-abs(gap) * 26f);

    float4 cloth = tex * (Light(n) * 1.2f) + Ramp(0.5f) * (smoothstep(0.1f, 0.3f, Edge(uv, 0.0013f)) * 0.25f);
    float4 tar = Ramp(0.02f + lum * 0.16f) + Ramp(0.4f) * (pow(shine, 2f) * 0.45f) + Ramp(0.95f) * (pow(shine, 5f) * 0.6f);

    float3 cell = Voro(p * 7f);
    float open = 0.5f + 0.5f * sin((t + cell.Z * 3f) * 6.2831853f);
    float petal = 0.5f + 0.5f * sin(cell.X * 34f - open * 5f + (cell.Y * 9f));
    float rose = smoothstep(0.42f, 0.1f, cell.X) * step(0.45f, cell.Z) * (0.25f + 0.75f * open);
    tar = tar + Ramp(0.48f) * (rose * (0.25f + petal * petal * 1.1f) * P.Bloom) + Ramp(0.8f) * (rose * pow(petal, 9f) * 0.5f);
    float skin = Skin(tex);
    float4 color = Mix(cloth, tar, dark * (1f - skin)) + Ramp(0.52f) * (lip * (1f - skin * 0.7f)) + Ramp(0.9f) * (exp(-abs(gap) * 110f) * 0.8f * (1f - skin));
    color = color + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f * (1f - skin * 0.6f));

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 6f, p.Y * 5f - t * 4f, p.Z * 6f), 4f);
    float low = smoothstep(0.2f, -0.3f, p.Y);
    return n * (w * w * 0.03f * low * P.Tide * P.Intensity);
}

== shell HavocPilotRibbons add all | Ribbons | Jirones
palette: #14020e #6a0a48 #f0207e #ff86b8 #fff0f6
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 4.2f, p.Y * 3.5f - t * 5f, p.Z * 4.2f), 5f);
    float f = Fbm3(float3(p.X * 7f + warp * 1.3f, p.Y * 4.2f - t * 5f, p.Z * 7f + warp), 5f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.5f, 0.76f, f) * smoothstep(0.35f, -0.35f, p.Y) * side;
    float4 c = Ramp(0.2f + a * 0.42f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 5f, p.Z * 5f), 5f);
    return n * 0.03f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.2f * w * w, 0f) * (0.4f + P.Height);
}
