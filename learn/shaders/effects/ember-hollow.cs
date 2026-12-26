title: Ember Hollow | Refugio de brasas
model: mushrooms
loop: 4

== surface EmberHollow | Living hearth | Hogar encendido
palette: #120907 #8a1f08 #ff6a1a #ffc552 #fffbe8
controls: Intensity=0.8 Intensity|Intensidad, Coals=0.65 Coals|Brasas, Lanterns=0.6 Lanterns|Farolillos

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
    float orange = smoothstep(0.36f, 0.55f, tex.X - tex.Z) * smoothstep(0.5f, 0.68f, tex.X);
    float leaf = smoothstep(0.02f, 0.1f, tex.Y - tex.X * 0.98f) * smoothstep(0.1f, 0.2f, tex.Y - tex.Z);
    float ghost = smoothstep(0.5f, 0.65f, lum) * smoothstep(0.28f, 0.14f, tex.X - tex.Z);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));

    float3 cell = Voro(float3(p.X * 9f, p.Y * 5f, p.Z * 9f));
    float breath = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 4f, p.Z * 5f), 4f);
    float hot = smoothstep(0.35f, 0.65f, breath + smoothstep(0.1f, -0.8f, p.Y) * 0.12f);
    float crack = smoothstep(0.12f, 0.02f, cell.Y);
    float4 bark = Ramp(0.03f + lum * 0.16f) * (0.55f + 0.7f * Light(n)) + float4(1f, 0.8f, 0.6f, 1f) * (pow(shine, 3f) * 0.14f);
    bark = bark + Ramp(0.4f + hot * 0.42f) * (crack * (0.25f + hot) * P.Coals * 1.4f) + Ramp(0.4f) * (exp(-cell.Y * 10f) * hot * 0.4f * P.Coals);

    float face = saturate(abs(dot(n, Eye(p))));
    float4 lamp = Ramp(0.36f + face * 0.42f + breath * 0.15f) * (0.75f + 0.4f * breath) + Ramp(1f) * (pow(shine, 5f) * 0.55f);
    float4 color = Mix(bark, lamp, orange * lerp(0.6f, 1f, P.Lanterns));
    color = Mix(color, Ramp(0.3f + breath * 0.3f) * (0.4f + 0.7f * Light(n)), leaf);
    float4 spirit = Mix(Ramp(0.62f), Ramp(0.95f), smoothstep(0.55f, 0.85f, lum)) * (0.5f + 0.5f * Light(n) + 0.12f * hot);
    color = Mix(color, spirit, ghost);

    float4 made = color + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.3f) * 0.65f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float high = smoothstep(0.3f, 0.9f, p.Y);
    return float3(sin((p.Y + t) * 6.2831853f) * 0.02f, 0f, cos((p.Y + t) * 6.2831853f) * 0.01f) * (high * P.Intensity);
}

== shell EmberHollowSparks add all | Sparks | Chispas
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
    return n * 0.11f + float3(0f, 0.05f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 7f, q.Z), 7f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}

== shell EmberHollowWarmth add back | Warmth | Calor
palette: #1c0602 #9a2c06 #ff7a1c #ffc858 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 5f, p.Z * 6f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.36f);
    c.W = saturate(a * 0.75f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.05f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
