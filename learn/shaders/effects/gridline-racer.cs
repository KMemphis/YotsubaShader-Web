title: Gridline Racer | Coche de luz
model: car
loop: 4

== surface GridlineRacer | Light blueprint | Plano de luz
palette: #02060c #0a3a5c #1ce8e0 #ffb02e #f4ffff
controls: Intensity=0.8 Intensity|Intensidad, Grid=0.6 Grid|Rejilla, Build=0.6 Build|Construcción

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Edge(float2 uv, float w)
{
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    return sqrt(a * a + b * b);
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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float wave = p.Z * 0.5f + 0.5f - (0.5f - 0.5f * cos(t * 6.2831853f)) * 1.2f + 0.1f;
    float front = exp(-abs(wave) * 16f);
    float built = smoothstep(0.02f, -0.12f, wave);

    float3 g = p * 10f;
    float gx = smoothstep(0.44f, 0.485f, abs(frac(g.X) - 0.5f)) * (1f - abs(n.X));
    float gy = smoothstep(0.44f, 0.485f, abs(frac(g.Y) - 0.5f)) * (1f - abs(n.Y));
    float gz = smoothstep(0.44f, 0.485f, abs(frac(g.Z) - 0.5f)) * (1f - abs(n.Z));
    float grid = max(gx, max(gy, gz));
    float node = saturate(gx * gz * 2f + gx * gy * 2f + gy * gz * 2f);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 0.6f)));
    float ink = smoothstep(0.12f, 0.3f, Edge(uv, 0.0016f));
    float rim = pow(1f - saturate(abs(dot(n, Eye(p)))), 2f);
    float4 glass = Ramp(0.03f) + Ramp(0.28f) * (0.12f + pow(shine, 2f) * 0.45f);
    float4 color = glass + Ramp(0.5f) * (grid * P.Grid * (1.3f + front * 1.8f) + ink * 0.35f + rim * 0.9f);
    float4 solid = Ramp(0.04f + lum * 0.35f) * (0.25f + shine * 1.2f) + Ramp(0.76f) * (ink * 0.9f + rim * 0.75f) + Ramp(0.5f) * (grid * 0.35f) + Ramp(0.98f) * (pow(shine, 4f) * 0.5f);
    color = Mix(color, solid, built * P.Build);

    float mark = step(0.8f, Hash(floor(g + float3(0.5f, 0.5f, 0.5f)) + float3(40f, 40f, 40f)));
    float blink = 0.5f + 0.5f * sin((t * 2f + p.X * 3f + p.Z * 2f) * 6.2831853f);
    color = color + Ramp(0.76f) * (saturate(node + ink * 0.35f) * mark * (0.5f + blink) * 1.5f);
    color = color + Ramp(0.55f) * (front * 0.55f) + Ramp(1f) * (exp(-abs(wave) * 90f) * 0.8f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float wave = p.Z * 0.5f + 0.5f - (0.5f - 0.5f * cos(t * 6.2831853f)) * 1.2f + 0.1f;
    return n * (exp(-abs(wave) * 14f) * 0.03f * P.Intensity);
}

== shell GridlineRacerData add all | Data | Datos
palette: #06283c #0f8ea0 #2ff5ea #ffc45a #ffffff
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
    return n * 0.07f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 20f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.1f, q.Y - t * 6f, q.Z), 6f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.35f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
