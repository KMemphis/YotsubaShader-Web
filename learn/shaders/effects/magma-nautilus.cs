title: Magma Nautilus | Nautilo de magma
model: kraken
loop: 4

== surface MagmaNautilus | Basalt and magma | Basalto y magma
palette: #0d0807 #7a1604 #ff5410 #ffbe3c #fffbe0
controls: Intensity=0.8 Intensity|Intensidad, Melt=0.6 Melt|Fusión, Heat=0.65 Heat|Calor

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

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float green = smoothstep(0.08f, 0.22f, tex.Y - tex.X) * smoothstep(0.1f, 0.3f, tex.Y - tex.Z);
    float3 cell = Voro(p * 7f + (Noise3(p * 9f, 64f) - 0.5f) * 0.9f);
    float open = lerp(0.03f, 0.16f, P.Melt) * (0.7f + 0.5f * sin((t + cell.Z * 2f) * 6.2831853f));
    float crack = smoothstep(open + 0.05f, open * 0.4f, cell.Y);

    float flow = Fbm3(float3(p.X * 10f, p.Y * 10f + t * 5f, p.Z * 10f), 5f);
    float4 lava = Ramp(0.42f + flow * 0.62f) * (0.75f + flow * 0.6f);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float rough = Fbm3(p * 30f, 64f);
    float4 rock = Ramp(0.02f + rough * 0.05f + lum * 0.08f) * (0.6f + 0.7f * Light(n)) + float4(1f, 0.8f, 0.65f, 1f) * (pow(shine, 3f) * 0.24f);
    float4 color = Mix(rock, lava, crack) + Ramp(0.42f) * (exp(-cell.Y * 9f) * P.Heat * (0.25f + flow * 0.6f));
    color = Mix(color, Ramp(0.75f + 0.2f * flow) * 1.15f, green);
    float under = saturate(-n.Y) * 0.35f;

    float4 made = color + Ramp(0.4f) * (under * P.Heat + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.6f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lump = Noise3(p * 7f, 64f);
    float beat = 0.5f + 0.5f * sin((t + p.Y * 0.8f) * 6.2831853f);
    return n * ((lump * lump * 0.035f * (0.5f + beat * 0.5f)) * P.Intensity);
}

== shell MagmaNautilusBurningAir add all | Burning air | Aire ardiente
palette: #1c0402 #a82606 #ff6a16 #ffc040 #fff4cc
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
    float a = smoothstep(0.5f, 0.76f, f) * smoothstep(-0.1f, 0.35f, p.Y) * side;
    float4 c = Ramp(0.22f + a * 0.42f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 6f, p.Z * 5f), 6f);
    return n * 0.02f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.17f * w * w, 0f) * (0.4f + P.Height);
}

== shell MagmaNautilusEmbers add all | Embers | Pavesas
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
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 7f, q.Z), 7f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
