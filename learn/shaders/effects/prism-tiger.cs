title: Prism Tiger | Tigre prismático
model: tiger
loop: 5

== surface PrismTiger | Prismatic crystal | Cristal prismático
palette: #2b5bff #18d9e8 #ffe94f #ff5d7a #b04dff
controls: Intensity=0.8 Intensity|Intensidad, Spread=0.55 Dispersion|Dispersión, Facets=0.6 Facets|Facetas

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

float4 Hue(float x)
{
    return Ramp(abs(frac(x) * 2f - 1f));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float stripe = 1f - smoothstep(0.24f, 0.46f, lum);
    float3 cell = Voro(p * float3(7f, 6f, 7f));
    float3 f = Facet(n, cell.Z, 0.25f + P.Facets * 0.8f);
    float3 eye = Eye(p);
    float3 r = reflect(-eye, f);
    float shine = RoomLight(r);
    float face = saturate(abs(dot(f, eye)));

    float band = (r.X * 0.5f + r.Y * 0.8f + r.Z * 0.3f) * lerp(0.5f, 1.6f, P.Spread) + cell.Z * 0.35f + t;
    float4 glass = Hue(band) * (0.18f + 0.55f * pow(1f - face, 1.3f) + shine * 0.42f);
    float inner = RoomLight(reflect(eye, f) + p);
    glass = glass + Hue(band + 0.33f) * (inner * 0.22f);
    float edge = smoothstep(0.05f, 0.008f, cell.Y);
    float white = pow(saturate(shine), 3f) * 0.9f + edge * 0.3f + pow(1f - saturate(abs(dot(n, Eye(p)))), 3f) * 0.7f;
    float4 color = glass + float4(1f, 1f, 1f, 1f) * white;
    float4 frosted = Mix(Hue(band + 0.15f), float4(1f, 1f, 1f, 1f), 0.55f) * (0.5f + 0.4f * Light(n));
    color = Mix(color, frosted, stripe * 0.75f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float head = smoothstep(0.7f, 0.4f, p.Z);
    return n * (pow(Noise3(p * 7f, 64f), 2f) * 0.05f * head + 0.004f * sin((t + p.Z) * 6.2831853f)) * P.Intensity;
}

== shell PrismTigerGlints add all | Glints | Destellos
palette: #2b5bff #18d9e8 #ffe94f #ff5d7a #ffffff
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
    return n * 0.1f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 16f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.09f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.2f + s * 0.8f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
