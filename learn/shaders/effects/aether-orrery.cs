title: Aether Orrery | Planetario de éter
model: orrery
loop: 6

== surface AetherOrrery | Crystal and runes | Cristal y runas
palette: #07101c #145a68 #2fe6d0 #e8a684 #fff8ec
controls: Intensity=0.8 Intensity|Intensidad, Map=0.65 Star map|Mapa, Runes=0.65 Runes|Runas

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
    float3 q = (p - float3(0.005f, 0.15f, 0f)) / 0.326f;
    float r = length(q);
    float globe = smoothstep(1.08f, 1.055f, r);
    float3 eye = Eye(p);
    float a = t * 6.2831853f;
    float3 s = float3(q.X * cos(a) + q.Z * sin(a), q.Y, q.Z * cos(a) - q.X * sin(a));

    float3 near = Voro(s * 4.2f + float3(20f, 20f, 20f));
    float3 back = Voro((s - eye * 0.5f) * 3f + float3(40f, 20f, 9f));
    float turn = 0.5f + 0.5f * sin((t * 2f + near.Z * 4f) * 6.2831853f);
    float line = smoothstep(0.045f, 0.015f, near.Y) * (0.25f + turn);
    float star = smoothstep(0.1f, 0.03f, near.X) + exp(-near.X * 9f) * 0.35f;
    float far = smoothstep(0.05f, 0.02f, back.Y) * 0.25f + smoothstep(0.09f, 0.02f, back.X) * 0.8f;
    float lat = smoothstep(0.46f, 0.49f, abs(frac(q.Y * 5f) - 0.5f)) * 0.35f;
    float hand = pow(1f - frac(atan2(q.Z, q.X) * 0.1591549f - t), 7f);
    float shine = RoomLight(reflect(-eye, n));
    float4 glass = Ramp(0.04f) + Ramp(0.25f) * (0.25f + hand * 0.8f) + Ramp(0.5f) * ((line + far + lat + hand * 0.18f) * P.Map);
    glass = glass + Ramp(0.96f) * (star * (0.3f + turn) * P.Map + pow(shine, 5f) * 0.7f) + Ramp(0.5f) * (pow(1f - saturate(dot(n, eye)), 2.5f) * 0.95f);

    float gleam = RoomLight(reflect(-eye, Carve(n, uv, 1.8f)));
    float lum = Lum(uv);
    float foot = smoothstep(-0.2f, -0.3f, p.Y);
    float4 rose = Mix(Ramp(0.72f), Ramp(0.95f), gleam * 0.7f) * (0.18f + gleam * 1.05f);
    float4 enamel = Ramp(0.08f + lum * 0.25f) * (0.5f + gleam);
    float4 metal = Mix(rose, enamel, foot * smoothstep(0.45f, 0.2f, lum));
    float tick = floor(atan2(p.Z, p.X) * 3.8197186f + 12f);
    float now = Wrap(floor(t * 24f) - tick + 48f, 24f);
    float glyph = smoothstep(0.07f, 0.2f, Edge(uv, 0.0015f)) * (0.12f + exp(-now * 0.3f));
    metal = metal + Ramp(0.52f) * (glyph * P.Runes * 1.2f);

    float4 made = Mix(metal, glass, globe) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.35f * (1f - globe));
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.0025f * (1f + sin((t + p.Y) * 6.2831853f)) * P.Intensity);
}

== shell AetherOrreryStars add all | Stars | Estrellas
palette: #0c4a58 #2fe6d0 #a8fff0 #ffd8c0 #ffffff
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
    return n * 0.11f + float3(0f, 0.01f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.1f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.35f + s * 0.6f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
