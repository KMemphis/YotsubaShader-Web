title: Permafrost Tiger | Tigre de permafrost
model: tiger
loop: 5

== surface PermafrostTiger | Dark crystal | Cristal oscuro
palette: #050a1e #12306e #2f7fd6 #8fdcff #f2fdff
controls: Intensity=0.8 Intensity|Intensidad, Growth=0.65 Crystal growth|Avance del cristal, Glow=0.6 Inner glow|Brillo interior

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

float Front(float3 p)
{
    float breath = 0.06f * sin(frac(P.Phase) * 6.2831853f);
    return smoothstep(-0.12f, 0.12f, lerp(-0.6f, 0.62f, P.Growth) - smoothstep(0.4f, 0.75f, p.Z) * 0.3f + breath + (Noise3(p * 6f, 64f) - 0.5f) * 0.5f - p.Y);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float stripe = 1f - smoothstep(0.24f, 0.46f, lum);
    float3 cell = Voro(float3(p.X * 9f, p.Y * 6f, p.Z * 9f));
    float grown = Front(p);

    float3 f = Facet(n, cell.Z, 0.95f);
    float shine = RoomLight(reflect(-Eye(p), f));
    float deep = Deep(p, n, 6f, 5f, t);
    float seam = smoothstep(0.07f, 0.01f, cell.Y);
    float4 ice = Ramp(0.1f + 0.22f * cell.Z + shine * 0.3f) * (0.42f + 0.75f * shine);
    ice = ice + Ramp(0.55f) * (deep * 0.55f * P.Glow) + Ramp(0.85f) * (seam * 0.55f + pow(saturate(shine), 4f) * 0.75f);
    float pulse = 0.65f + 0.35f * sin((t * 2f - p.Z * 0.8f) * 6.2831853f);
    ice = ice + Ramp(0.72f) * (stripe * pulse * P.Glow * 1.1f);

    float frost = Fbm3(p * 22f, 64f);
    float4 fur = Ramp(0.2f + lum * 0.55f) * (0.35f + 0.6f * lum) * Light(n) + Ramp(1f) * (smoothstep(0.55f, 0.8f, frost) * 0.3f * saturate(n.Y + 0.4f));
    float edge = grown * (1f - grown) * 4f;
    float4 color = Mix(fur, ice, grown) + Ramp(0.9f) * (edge * 0.3f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.6f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float3 q = float3(p.X * 7f, p.Y * 5f, p.Z * 7f);
    float spike = pow(Noise3(q, 64f), 3f);
    return (n + float3(0f, 0.6f, 0f)) * (spike * 0.13f * Front(p) * smoothstep(0.7f, 0.4f, p.Z) * P.Intensity);
}

== shell PermafrostTigerDiamondDust add all | Diamond dust | Polvo de diamante
palette: #0a2a66 #2f7fd6 #7fd4ff #c9f1ff #ffffff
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
    return n * 0.13f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y + t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.55f + s * 0.45f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
