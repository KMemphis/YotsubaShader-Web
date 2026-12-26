title: Neon Hex Racer | Deportivo hexagonal
model: car
loop: 3

== surface NeonHexRacer | Carbon and LED | Carbono y LED
palette: #06080f #1b2438 #10e0ff #ff2fb4 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Hexes=0.65 Hexagons|Hexágonos, Neon=0.65 Neon|Neón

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

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
}

float3 Hexa(float2 q)
{
    float ax = q.X - floor(q.X) - 0.5f;
    float ay = q.Y - floor(q.Y / 1.7320508f) * 1.7320508f - 0.8660254f;
    float bx = q.X - 0.5f - floor(q.X - 0.5f) - 0.5f;
    float by = q.Y - 0.8660254f - floor((q.Y - 0.8660254f) / 1.7320508f) * 1.7320508f - 0.8660254f;
    float gx = ax;
    float gy = ay;
    if (bx * bx + by * by < ax * ax + ay * ay)
    {
        gx = bx;
        gy = by;
    }
    float d = max(abs(gx), abs(gx) * 0.5f + abs(gy) * 0.8660254f);
    return float3(0.5f - d, q.X - gx, q.Y - gy);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float2 g = Planar(p, n);
    float weave = step(0.5f, frac(floor(g.X * 90f) * 0.5f + floor(g.Y * 45f) * 0.5f));
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 0.6f)));
    float4 carbon = Ramp(0.06f + weave * 0.09f) * (0.65f + shine * 0.9f) + Ramp(1f) * (pow(shine, 4f) * 0.35f);

    float4 tone = Mix(Ramp(0.5f), Ramp(0.75f), smoothstep(-0.7f, 0.7f, p.Z + sin(t * 6.2831853f) * 0.3f));
    float3 h = Hexa(g * 11f);
    float id = Hash(float3(floor(h.Y * 5f + 90f), floor(h.Z * 5f + 90f), 4f));
    float pulse = pow(0.5f + 0.5f * sin((p.Z * 0.7f - t * 2f + id * 0.25f) * 6.2831853f), 5f);
    float edge = exp(-h.X * 30f);
    float awake = step(0.55f, id) * (0.12f + pulse);
    float4 color = carbon + tone * ((edge * (0.12f + pulse * 1.1f) + awake * smoothstep(0.05f, 0.3f, h.X) * 0.35f) * P.Hexes * 1.2f);

    float seam = smoothstep(0.2f, 0.4f, Edge(uv, 0.0015f));
    color = color + tone * (seam * P.Neon * 0.55f);
    float strip = exp(-abs(p.Y + 0.27f) * 45f) * smoothstep(0.1f, 0.2f, abs(p.X));
    color = color + tone * (strip * P.Neon * 1.6f) + Ramp(1f) * (exp(-abs(p.Y + 0.27f) * 140f) * P.Neon * 0.6f);

    float zc = lerp(-0.57f, 0.5f, step(0f, p.Z));
    float2 w = float2(p.Z - zc, p.Y + 0.2f);
    float r = length(w);
    float wheel = smoothstep(0.19f, 0.17f, r) * smoothstep(0.2f, 0.26f, abs(p.X));
    float blade = pow(0.5f + 0.5f * sin(atan2(w.Y, w.X) * 7f + r * 22f - t * 25.13274f), 3f);
    float ring = exp(-abs(r - 0.135f) * 130f);
    color = Mix(color, Ramp(0.04f) + tone * (blade * smoothstep(0.15f, 0.04f, r) * 0.9f + ring * 1.4f), wheel * 0.9f);
    float lamp = exp(-length(float3(abs(p.X) - 0.26f, p.Y + 0.02f, p.Z - 0.8f)) * 20f);

    float4 made = color + Ramp(0.52f) * (lamp * 1.6f) + tone * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.55f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float pulse = pow(0.5f + 0.5f * sin((p.Z * 0.7f - t * 2f) * 6.2831853f), 8f);
    return n * (pulse * 0.006f * P.Intensity);
}

== shell NeonHexRacerUnderglow add back | Underglow | Luz inferior
palette: #04243a #0a90c8 #12e0ff #ff4fc0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 4f, p.Y * 2.8f - t * 3f, p.Z * 4f), 3f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.8f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.25f + a * 0.5f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, -0.05f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
