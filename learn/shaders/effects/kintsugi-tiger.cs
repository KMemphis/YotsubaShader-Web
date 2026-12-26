title: Kintsugi Tiger | Tigre kintsugi
model: tiger
loop: 5

== surface KintsugiTiger | Porcelain and gold | Porcelana y oro
palette: #0a1c5c #2b57c4 #f1efe8 #e8a42c #fff1bd
controls: Intensity=0.8 Intensity|Intensidad, Seams=0.55 Gold width|Grosor del oro, Light=0.6 Gold light|Luz del oro

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float3 q = p * 3.6f;
    q = q + float3(Noise3(p * 9f, 64f), Noise3(p * 9f + float3(5f, 0f, 0f), 64f), Noise3(p * 9f + float3(0f, 0f, 5f), 64f)) * 0.5f;
    float3 cell = Voro(q);
    float w = lerp(0.02f, 0.085f, P.Seams) * lerp(1f, 0.55f, smoothstep(0.5f, 0.75f, p.Z));
    float seam = smoothstep(w, w * 0.55f, cell.Y);

    float shine = RoomLight(reflect(-Eye(p), n));
    float blue = 1f - smoothstep(0.2f, 0.5f, lum + (Noise3(p * 30f, 64f) - 0.5f) * 0.1f);
    float4 paint = Mix(Ramp(0.5f) * 0.92f, Ramp(0.02f + 0.24f * smoothstep(0.1f, 0.4f, lum)), blue);
    float4 glaze = paint * (0.42f + 0.62f * Light(n)) + float4(0.85f, 0.92f, 1f, 1f) * (pow(shine, 3f) * 0.5f + pow(1f - saturate(abs(dot(n, Eye(p)))), 3.5f) * 0.35f);

    float3 g = Bump(p, n, 24f, 1.2f);
    float gleam = RoomLight(reflect(-Eye(p), g));
    float pulse = pow(0.5f + 0.5f * sin((t + p.Z * 0.55f + p.Y * 0.4f) * 6.2831853f), 5f);
    float4 gold = Ramp(0.74f + gleam * 0.16f) * (0.42f + gleam * 0.85f) + Ramp(0.9f) * (pulse * P.Light * 0.8f);
    float shadow = smoothstep(w * 2.2f, w, cell.Y) * 0.35f;
    float4 color = Mix(glaze * (1f - shadow), gold, seam) + Ramp(0.75f) * (exp(-cell.Y * 16f) * pulse * P.Light * 0.4f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.004f * sin((t + p.Z * 0.5f) * 6.2831853f) * P.Intensity);
}

== shell KintsugiTigerGoldDust add all | Gold dust | Polvo de oro
palette: #3a2204 #a86a10 #ffb52e #ffdf8a #fffbe6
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
    return n * 0.09f + float3(0f, 0.01f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.07f);
    float spark = 1f - 0.6f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
