title: Neon Citadel | Ciudadela neón
model: fortress
loop: 5

== surface NeonCitadel | Night city | Ciudad de noche
palette: #0a0a1e #3a2a8a #ff2f9a #22e6ff #fff0c0
controls: Intensity=0.8 Intensity|Intensidad, Windows=0.65 Windows|Ventanas, Neon=0.6 Neon|Neón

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
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float blue = smoothstep(0.03f, 0.12f, tex.Z - tex.X);
    float red = smoothstep(0.25f, 0.4f, tex.X - tex.Z) * smoothstep(0.12f, 0.2f, tex.X - tex.Y);
    float4 rock = Ramp(0.04f + lum * 0.24f) * (0.35f + 0.7f * Light(n)) + Mix(Ramp(0.5f), Ramp(0.75f), 0.5f + 0.5f * n.X) * (pow(shine, 2f) * 0.32f);

    float2 g = Planar(p, n) * float2(34f, 30f);
    float3 id = float3(floor(g.X) + 90f, floor(g.Y) + 90f, floor(p.Z * 6f) + 20f);
    float h = Hash(id);
    float2 f = float2(abs(frac(g.X) - 0.5f), abs(frac(g.Y) - 0.5f));
    float pane = smoothstep(0.32f, 0.24f, f.X) * smoothstep(0.38f, 0.3f, f.Y) * smoothstep(0.5f, 0.3f, abs(n.Y));
    float on = step(0.62f, h) * (0.55f + 0.45f * step(0.25f, frac(h * 9f + t)));
    float4 glass = Ramp(0.5f + floor(frac(h * 13f) * 2.99f) * 0.25f);
    float4 color = rock + glass * (pane * on * P.Windows * 1.5f);

    float level = abs(frac(p.Y * 5f + 0.1f) - 0.5f);
    float rail = exp(-abs(level - 0.48f) * 90f) * smoothstep(0.6f, 0.3f, abs(n.Y));
    float run = pow(frac(atan2(p.Z, p.X) * 0.47746f - t * 2f + floor(p.Y * 5f + 0.1f) * 0.37f), 5f);
    color = color + Mix(Ramp(0.5f), Ramp(0.75f), step(0.5f, frac(floor(p.Y * 5f + 0.1f) * 0.5f))) * (rail * (0.4f + run * 1.6f) * P.Neon * 1.1f);
    float scan = 0.7f + 0.3f * sin(p.Y * 220f);
    color = Mix(color, Mix(Ramp(0.5f), Ramp(0.75f), 0.5f + 0.5f * sin((p.Y * 2f + t) * 6.2831853f)) * ((0.35f + 0.7f * Light(n)) * scan * 1.15f), red);
    color = Mix(color, Ramp(0.75f) * (0.7f + 0.3f * sin((p.X * 6f + p.Z * 4f + t * 2f) * 6.2831853f)), blue);

    float4 made = color + Ramp(0.42f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.5f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float sky = smoothstep(0.3f, 0.36f, p.Y) * smoothstep(0.02f, 0.12f, p.X);
    return float3(0f, sin((t + p.X) * 6.2831853f) * 0.012f * sky * P.Intensity, 0f);
}

== shell NeonCitadelDrones add all | Drones | Drones
palette: #3a1a9a #ff3aa0 #30e0ff #ffe6a0 #ffffff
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
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.1f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.25f + s * 0.65f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
