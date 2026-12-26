title: Crimson Nanoswarm | Enjambre carmesí
model: beast
loop: 4

== surface CrimsonNanoswarm | Living plates | Placas vivas
palette: #08070a #3a0a10 #e0122a #ff6a4a #fff0e2
controls: Intensity=0.8 Intensity|Intensidad, Swarm=0.65 Activity|Actividad, Heat=0.65 Heat|Calor

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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

float3 Facet(float3 n, float id, float amount)
{
    float3 tilt = float3(frac(id * 17.13f) - 0.5f, frac(id * 41.7f) - 0.5f, frac(id * 73.9f) - 0.5f);
    return normalize(n + tilt * amount);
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
    float4 tex = BaseColor(uv);
    float3 h = Hexa(Planar(p, n) * 13f);
    float id = Hash(float3(floor(h.Y * 5f + 90f), floor(h.Z * 5f + 90f), 3f));
    float wave = pow(0.5f + 0.5f * sin((p.X * 0.6f + p.Y * 0.5f + p.Z * 0.4f - t) * 6.2831853f), 3f);
    float active = saturate(wave * 1.2f + step(0.9f, frac(id + t)) * 0.8f) * P.Swarm;

    float bevel = smoothstep(0.03f, 0.16f, h.X);
    float3 c = Facet(Carve(n, uv, 1f), id, 0.3f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float4 plate = Ramp(0.03f + id * 0.09f) * (0.6f + shine * 1.1f) + Ramp(0.95f) * (pow(shine, 3f) * 0.22f);
    float seam = 1f - smoothstep(0.02f, 0.09f, h.X);
    float glow = exp(-h.X * 16f);
    float4 color = plate * (0.35f + 0.65f * bevel) + Ramp(0.5f) * ((seam * 0.6f + glow * 0.35f) * (0.25f + active * 1.5f) * P.Heat * 1.4f);
    color = color + Ramp(0.78f) * (seam * active * P.Heat * 0.9f);

    float2 g = Planar(p, n) * 78f;
    float trace = max(step(0.86f, frac(g.X)) * step(0.5f, Hash(float3(floor(g.X) + 200f, floor(g.Y * 0.25f) + 200f, 1f))), step(0.86f, frac(g.Y)) * step(0.5f, Hash(float3(floor(g.X * 0.25f) + 200f, floor(g.Y) + 200f, 2f))));
    color = color + Ramp(0.6f) * (trace * bevel * active * 0.8f);
    float hot = smoothstep(0.12f, 0.35f, tex.X - max(tex.Y, tex.Z));
    color = Mix(color, Ramp(0.82f) * (0.95f + 0.2f * sin(t * 12.566371f)), hot * 0.9f);

    float4 made = color + Ramp(0.48f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lump = Noise3(p * 13f, 64f);
    return n * ((pow(0.5f + 0.5f * sin((p.X * 0.6f + p.Y * 0.5f + p.Z * 0.4f - t) * 6.2831853f), 3f) * (0.006f + 0.03f * lump * lump)) * P.Swarm * P.Intensity);
}

== shell CrimsonNanoswarmNanites add all | Nanites | Nanitos
palette: #3a0208 #b00a1e #ff2a38 #ff8a6a #fff0e2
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
    return n * 0.09f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 18f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.8f, q.Y - t * 8f, q.Z), 8f, 0.05f + P.Amount * 0.18f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}

== shell CrimsonNanoswarmHeatGlow add back | Heat glow | Calor
palette: #1a0206 #7a0614 #e0142a #ff6a4a #fff0e2
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 4f, p.Z * 6f), 4f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.35f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
