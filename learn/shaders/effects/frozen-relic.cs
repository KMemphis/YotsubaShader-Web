title: Frozen Relic | Reliquia helada
model: car
loop: 5

== surface FrozenRelic | Ice over rust | Hielo sobre óxido
palette: #061630 #1c5fa8 #6fc4f0 #d4f2ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Ice=0.65 Ice|Hielo, Snow=0.6 Snow|Nieve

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

float3 Facet(float3 n, float id, float amount)
{
    float3 tilt = float3(frac(id * 17.13f) - 0.5f, frac(id * 41.7f) - 0.5f, frac(id * 73.9f) - 0.5f);
    return normalize(n + tilt * amount);
}

float Deep(float3 p, float3 n, float freq, float period, float t)
{
    float3 into = normalize(-Eye(p) - n * 0.7f);
    float sum = 0f;
    for (int i = 0; i < 6; i++)
    {
        float3 q = (p + into * (i * 0.035f)) * freq;
        float m = Noise3(float3(q.X, q.Y - t * period, q.Z), period);
        float k = Noise3(float3(q.X * 2.3f + m, q.Y * 2.3f - t * period * 2f, q.Z * 2.3f), period * 2f);
        sum += smoothstep(0.42f, 0.85f, m * 0.6f + k * 0.4f) * (1f - i * 0.13f);
    }
    return saturate(sum * 0.38f);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float3 cell = Voro(p * 5.5f);
    float3 f = Facet(Bump(p, n, 12f, 0.4f), cell.Z, 0.35f);
    float shine = RoomLight(reflect(-Eye(p), f));
    float thick = smoothstep(0.62f, 0.3f, Fbm3(p * 4f, 64f) - P.Ice * 0.25f + 0.1f);

    float4 rust = tex * (0.55f + 0.7f * Light(n)) + Ramp(0.35f) * 0.1f;
    float deep = Deep(p, n, 6f, 4f, t);
    float4 ice = Mix(rust * 0.7f, Ramp(0.22f + deep * 0.4f), 0.62f) * (0.6f + shine * 0.6f);
    ice = ice + Ramp(0.95f) * (pow(shine, 4f) * 0.85f) + Ramp(0.7f) * (smoothstep(0.05f, 0.01f, cell.Y) * 0.4f);
    float4 color = Mix(rust, ice, thick);
    float glow = pow(0.5f + 0.5f * sin((p.Z * 0.6f - t) * 6.2831853f), 4f);
    color = color + Ramp(0.52f) * (glow * thick * (0.12f + deep * 0.35f));

    float grain = Fbm3(p * 22f, 64f);
    float snow = smoothstep(0.62f, 0.86f, n.Y + (grain - 0.5f) * 0.7f + P.Snow * 0.35f - 0.22f);
    float glint = step(0.99f, Hash(floor(p * 110f))) * pow(0.5f + 0.5f * sin((t * 2f + p.X * 5f) * 6.2831853f), 4f);
    color = Mix(color, Ramp(0.9f) * (0.66f + 0.4f * Light(n)) + Ramp(1f) * glint, snow);

    float4 made = color + Ramp(0.62f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float under = saturate(0.35f - n.Y);
    float drop = pow(Noise3(float3(p.X * 24f, 3f, p.Z * 24f), 64f), 4f);
    float lump = Noise3(p * 9f, 64f);
    return (float3(0f, -0.42f * drop * under * P.Ice, 0f) + n * (lump * 0.016f)) * P.Intensity;
}

== shell FrozenRelicFrozenAir normal all | Frozen air | Aire helado
palette: #2a5a8a #6fa8d0 #a8d4ee #dff4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Density=0.6 Density|Densidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f);
    float f = Fbm3(float3(p.X * 5f + warp * 1.6f, p.Y * 4f - t * 3f, p.Z * 5f + warp), 3f);
    float facing = abs(dot(n, Eye(p)));
    float a = smoothstep(0.48f, 0.78f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(0.1f, -0.3f, p.Y);
    float4 c = Ramp(0.3f + f * 0.5f);
    c.W = saturate(a * 0.4f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 3f, p.Z * 3.5f), 3f);
    return n * (0.04f * (0.4f + w)) + float3(0f, -0.06f * w * w, 0f);
}

== shell FrozenRelicSnowfall add all | Snowfall | Nieve
palette: #2f78b8 #8fd0f0 #c8ecff #eefaff #ffffff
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
    return n * 0.14f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.6f, q.Y + t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.5f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
