title: Constellation Bow | Arco de constelaciones
model: bow
loop: 6

== surface ConstellationBow | Star map | Mapa de estrellas
palette: #050a22 #17317a #4f8ff0 #f4c768 #fff9ea
controls: Intensity=0.8 Intensity|Intensidad, Map=0.7 Map|Mapa, Comet=0.6 Comet|Cometa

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

float Stars(float3 p, float freq, float amount)
{
    float3 d = Eye(p) * freq + p * (freq * 0.22f);
    float3 c = floor(d);
    float h = Hash(c);
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.3f + 0.4f * frac(k * 13.7f), 0.3f + 0.4f * frac(k * 31.3f), 0.3f + 0.4f * frac(k * 71.9f));
    float s = 0.06f + 0.16f * frac(k * 5.3f) * frac(k * 5.3f);
    float dist = distance(d - c, o);
    return smoothstep(s, s * 0.2f, dist) * (0.55f + 0.45f * sin((P.Phase * floor(1f + 3f * frac(k * 9.1f)) + k * 7f) * 6.2831853f));
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.2f)));
    float sky = Fbm3(float3(p.X * 4f, p.Y * 3f - t * 2f, p.Z * 4f), 2f);
    float4 color = Ramp(0.02f + sky * 0.2f) * (0.6f + shine * 0.6f) + Ramp(0.55f) * (pow(shine, 3f) * 0.45f);
    color = color + Ramp(0.4f) * (smoothstep(0.5f, 0.75f, sky) * 0.35f) + Ramp(1f) * (Stars(p, 40f, 0.14f) * 0.8f);

    float3 cell = Voro(float3(p.X * 9f, p.Y * 6f, p.Z * 9f));
    float line = smoothstep(0.05f, 0.015f, cell.Y);
    float dash = step(0.3f, frac((p.Y + p.X + p.Z) * 26f));
    float turn = pow(0.5f + 0.5f * sin((t + cell.Z) * 6.2831853f), 3f);
    float star = smoothstep(0.1f, 0.03f, cell.X) + exp(-cell.X * 12f) * 0.45f;
    color = color + Ramp(0.72f) * (line * dash * (0.5f + turn * 0.9f) * P.Map) + Ramp(0.88f) * (star * (0.35f + turn) * P.Map);
    float metal = smoothstep(0.5f, 0.66f, lum) * 0.8f;
    color = Mix(color, Ramp(0.74f + shine * 0.12f) * (0.3f + shine), metal);

    float comet = frac(p.Y * 0.5f + 0.5f - t);
    float tail = pow(1f - comet, 9f) * smoothstep(0f, 0.012f, comet);
    color = color + Ramp(0.9f) * (tail * P.Comet * 1.1f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, abs(p.Y));
    color = Mix(color, Ramp(0.9f) * (0.75f + tail), cord);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float comet = frac(p.Y * 0.5f + 0.5f - t);
    return n * (exp(-abs(comet - 0.05f) * 30f) * 0.012f * P.Comet * P.Intensity);
}

== shell ConstellationBowLooseStars add all | Loose stars | Estrellas sueltas
palette: #17317a #4f8ff0 #a8ccff #ffe2a0 #ffffff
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
    return n * 0.12f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.4f + s * 0.6f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
