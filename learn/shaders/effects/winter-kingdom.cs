title: Winter Kingdom | Reino de invierno
model: fortress
loop: 6

== surface WinterKingdom | Snow and aurora | Nieve y aurora
palette: #14285a #4a86c8 #58e8c0 #e6f4ff #ffc05a
controls: Intensity=0.8 Intensity|Intensidad, Snow=0.65 Snow|Nieve, Aurora=0.6 Aurora|Aurora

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

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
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
    float blue = smoothstep(0.03f, 0.12f, tex.Z - tex.X);
    float red = smoothstep(0.25f, 0.4f, tex.X - tex.Z) * smoothstep(0.12f, 0.2f, tex.X - tex.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.4f)));
    float light = 0.3f + 0.75f * Light(n);

    float4 stone = Mix(Ramp(0.05f), Ramp(0.32f), lum * 1.1f) * light + tex * (0.1f * light);
    stone = Mix(stone, Mix(float4(0.75f, 0.16f, 0.2f, 1f), Ramp(0.75f), 0.12f) * light, red * 0.85f);
    float grain = Fbm3(p * 20f, 64f);
    float cover = smoothstep(0.42f, 0.7f, n.Y + (grain - 0.5f) * 0.7f + P.Snow * 0.35f - 0.26f);
    float4 snow = Mix(Ramp(0.24f), Ramp(0.75f), smoothstep(0.1f, 0.75f, Light(n))) * (0.34f + 0.5f * Light(n));
    float glint = step(0.988f, Hash(floor(p * 95f) + float3(99f, 99f, 99f))) * pow(0.5f + 0.5f * sin((t * 2f + p.X * 6f) * 6.2831853f), 4f);
    float4 color = Mix(stone, snow + Ramp(0.75f) * glint, cover);

    float curtain = Noise3(float3(p.X * 2.4f + p.Z * 1.6f, p.Y * 0.8f + t * 2f, 3f), 2f);
    float band = pow(1f - abs(curtain * 2f - 1f), 5f);
    color = color + Mix(Ramp(0.5f), float4(0.62f, 0.36f, 1f, 1f), smoothstep(-0.1f, 0.6f, p.Y)) * (band * P.Aurora * (0.45f + 0.5f * Light(n)));
    float2 g = Planar(p, n) * float2(26f, 24f);
    float h = Hash(float3(floor(g.X) + 90f, floor(g.Y) + 90f, 7f));
    float pane = smoothstep(0.3f, 0.2f, abs(frac(g.X) - 0.5f)) * smoothstep(0.36f, 0.26f, abs(frac(g.Y) - 0.5f)) * smoothstep(0.45f, 0.25f, abs(n.Y));
    float flick = 0.8f + 0.2f * sin((t * 3f + h * 9f) * 6.2831853f);
    color = color + Ramp(1f) * (pane * step(0.6f, h) * flick * (1f - cover) * 1.7f);
    float crack = smoothstep(0.05f, 0.015f, Voro(p * 14f).Y);
    color = Mix(color, Ramp(0.4f + shine * 0.3f) * (0.6f + shine * 0.6f) + Ramp(0.75f) * (crack * 0.6f), blue);

    float4 made = color + Ramp(0.35f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.5f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float under = saturate(0.1f - n.Y);
    float drop = pow(Noise3(float3(p.X * 34f, 3f, p.Z * 34f), 64f), 5f);
    float sky = smoothstep(0.3f, 0.36f, p.Y);
    return float3(0f, -0.2f * drop * under * (1f - sky), 0f) * (P.Snow * P.Intensity);
}

== shell WinterKingdomSnowfall add all | Snowfall | Nevada
palette: #3a6ab0 #7aaee0 #b4d8f5 #e0f2ff #ffffff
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
