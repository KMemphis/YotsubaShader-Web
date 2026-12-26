title: Glacial Bow | Arco glacial
model: bow
loop: 5

== surface GlacialBow | Blue ice | Hielo azul
palette: #04122e #0f4f9e #3fb0f0 #b4ecff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Shards=0.65 Shards|Esquirlas, Core=0.6 Core light|Luz interior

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
    float3 cell = Voro(float3(p.X * 16f, p.Y * 7f, p.Z * 16f));
    float3 f = Facet(n, cell.Z, 0.9f);
    float3 eye = Eye(p);
    float shine = RoomLight(reflect(-eye, f));
    float deep = Deep(p, n, 8f, 4f, t);
    float core = pow(saturate(abs(dot(n, eye))), 2f);
    float pulse = 0.6f + 0.4f * sin((abs(p.Y) * 1.2f - t) * 6.2831853f);
    float4 ice = Ramp(0.12f + cell.Z * 0.22f + shine * 0.22f) * (0.4f + shine * 0.85f);
    ice = ice + Ramp(0.58f) * (core * pulse * P.Core * 0.75f + deep * 0.4f);
    ice = ice + Ramp(0.86f) * (smoothstep(0.06f, 0.01f, cell.Y) * 0.55f) + Ramp(1f) * (pow(saturate(shine), 4f) * 0.7f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.55f);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, abs(p.Y));
    float bead = pow(0.5f + 0.5f * sin((p.Y * 6f - t * 2f) * 6.2831853f), 6f);
    ice = Mix(ice, Ramp(0.7f + bead * 0.3f) * 1.1f, cord);

    float4 made = ice;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, abs(p.Y));
    float spike = pow(Noise3(float3(p.X * 14f, p.Y * 11f, p.Z * 14f), 64f), 3.5f);
    float3 way = normalize(n + float3(-0.5f, sign(p.Y) * 0.8f, 0f));
    return way * (spike * 0.3f * P.Shards * (1f - cord) * P.Intensity);
}

== shell GlacialBowFrozenBreath add back | Frozen breath | Aliento helado
palette: #08285a #1f78c8 #5cc4f5 #c8f2ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 3f, p.Z * 6f), 3f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.5f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.2f + a * 0.4f);
    c.W = saturate(a * 0.9f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, -0.05f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell GlacialBowCrystals add all | Crystals | Cristales
palette: #1f6fb8 #7fd0f5 #bfeaff #e9faff #ffffff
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
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y + t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.6f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.55f + s * 0.45f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
