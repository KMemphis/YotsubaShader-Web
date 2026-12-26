title: Verdant Bow | Arco de la selva
model: bow
loop: 5

== surface VerdantBow | Living wood | Madera viva
palette: #1c1008 #5a3416 #3fae3a #c6ff5a #fffbd0
controls: Intensity=0.8 Intensity|Intensidad, Sap=0.65 Sap|Savia, Moss=0.55 Moss|Musgo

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
    float leaf = smoothstep(0.02f, 0.1f, tex.Y - tex.X * 0.95f);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));

    float bend = Noise3(float3(p.X * 5f, p.Y * 3f, p.Z * 5f), 64f);
    float grain = 0.5f + 0.5f * sin((p.X * 9f + p.Z * 12f + bend * 3f) * 6.2831853f);
    float4 wood = Mix(Ramp(0.05f), Ramp(0.3f), grain * 0.6f + lum) * (1f + shine * 0.9f) + tex * (0.25f * Light(n));
    float moss = smoothstep(0.52f, 0.66f, Fbm3(p * 9f, 64f) + n.Y * 0.16f + P.Moss * 0.16f - 0.08f);
    float tuft = Noise3(p * 70f, 64f);
    wood = Mix(wood, Ramp(0.46f + tuft * 0.16f) * (0.4f + tuft * 0.95f), moss * 0.9f);
    float channel = abs(Noise3(float3(p.X * 13f + bend * 2f, p.Y * 4f, p.Z * 13f), 64f) - 0.5f);
    float run = pow(frac(abs(p.Y) * 0.9f - t), 5f) + 0.22f;
    float sap = exp(-channel * 46f);
    float4 color = wood + Ramp(0.62f) * (sap * run * P.Sap * 1.5f) + Ramp(0.92f) * (smoothstep(0.03f, 0.005f, channel) * run * P.Sap * 0.8f);

    float3 cell = Voro(p * float3(13f, 11f, 13f));
    float turn = frac(cell.Z * 5f + t);
    float open = smoothstep(0f, 0.25f, turn) * smoothstep(1f, 0.7f, turn) * step(0.72f, cell.Z);
    float flower = smoothstep(0.3f * open, 0.3f * open - 0.08f, cell.X) * step(0.02f, open);
    color = Mix(color, Mix(Ramp(1f), Ramp(0.78f), smoothstep(0.05f, 0.22f, cell.X)) * 1.05f, flower);
    color = Mix(color, Ramp(0.55f + lum * 0.4f) * (0.5f + shine), leaf * 0.85f);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, abs(p.Y));
    color = Mix(color, Ramp(0.8f) * (0.7f + run), cord);

    float4 made = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.45f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.005f * sin((abs(p.Y) - t) * 6.2831853f) * P.Intensity);
}

== shell VerdantBowPollen add all | Pollen | Polen
palette: #2f6a12 #8fd63a #ffe45a #fff3a8 #ffffff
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
    return n * 0.13f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.7f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.4f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.35f + s * 0.55f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
