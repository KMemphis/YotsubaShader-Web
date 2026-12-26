title: Obsidian Titan | Titán de obsidiana
model: warrior
loop: 5

== surface ObsidianTitan | Obsidian and gold | Obsidiana y oro
palette: #06060a #232838 #c8780e #ffc04a #fff4d2
controls: Intensity=0.8 Intensity|Intensidad, Veins=0.6 Veins|Vetas, Facets=0.6 Facets|Facetas

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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
    float4 tex = BaseColor(uv);
    float3 q = p * 7f + (Noise3(p * 6f, 64f) - 0.5f) * 1.2f;
    float3 cell = Voro(q);
    float3 c = normalize(Carve(n, uv, 1.2f) + Facet(n, cell.Z, 0.7f * P.Facets) * 0.8f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float4 glass = Ramp(0.02f + cell.Z * 0.06f) + Ramp(0.25f) * (shine * 0.65f) + float4(0.8f, 0.88f, 1f, 1f) * (pow(shine, 4f) * 0.75f);

    float vein = smoothstep(0.075f * (0.4f + P.Veins), 0.012f, cell.Y);
    float beat = pow(0.5f + 0.5f * sin((length(p - float3(0f, 0.35f, 0f)) * 1.4f - t * 2f) * 6.2831853f), 4f);
    float melt = Noise3(float3(p.X * 14f, p.Y * 14f + t * 4f, p.Z * 14f), 4f);
    float4 gold = Ramp(0.5f + melt * 0.25f) * (0.5f + shine * 0.8f) + Ramp(0.82f) * (beat * 0.75f);
    float4 color = Mix(glass, gold, vein) + Ramp(0.52f) * (exp(-cell.Y * 13f) * (0.12f + beat * 0.55f) * P.Veins);
    float hot = smoothstep(0.3f, 0.55f, tex.X - tex.Z);
    float4 fire = Ramp(0.6f + melt * 0.35f) * 1.1f;
    color = Mix(color, fire, hot);

    float4 made = color + Ramp(0.7f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.55f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float beat = 0.5f + 0.5f * sin(t * 12.566371f);
    return n * (exp(-length(p - float3(0f, 0.35f, 0f)) * 6f) * beat * 0.01f * P.Intensity);
}

== shell ObsidianTitanGoldenEmbers add all | Golden embers | Pavesas de oro
palette: #3a1c02 #c06a0a #ffb02e #ffe08a #ffffff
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
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 6f, q.Z), 6f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
