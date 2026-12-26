title: Event Horizon | Bestia del horizonte
model: beast
loop: 4

== surface EventHorizon | Dark matter | Materia oscura
palette: #030008 #2a0a5e #7a2bff #c98bff #fbf0ff
controls: Intensity=0.8 Intensity|Intensidad, Currents=0.6 Currents|Corrientes, Rim=0.65 Light rim|Borde de luz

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

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float deep = Deep(p, n, 5f, 4f, t);

    float3 heart = p - float3(0.25f, 0.12f, 0.15f);
    float dist = length(heart);
    float warp = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 2f, p.Z * 5f), 2f);
    float ring = abs(frac(dist * 4.5f + warp * 1.5f + t * 2f) - 0.5f) * 2f;
    float vein = smoothstep(0.84f, 0.99f, ring) * smoothstep(1.05f, 0.25f, dist);
    float glow = pow(ring, 6f) * smoothstep(1.1f, 0.2f, dist);

    float3 c = Carve(n, uv, 1.6f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float4 color = Ramp(0.03f) + Ramp(0.28f) * (deep * 0.4f + lum * 0.3f) + Ramp(0.72f) * (pow(shine, 3f) * 0.3f);
    color = color + Ramp(0.42f) * (glow * 0.5f * P.Currents) + Ramp(0.85f) * (vein * P.Currents * 1.2f);

    float hot = smoothstep(0.12f, 0.35f, tex.X - max(tex.Y, tex.Z));
    color = Mix(color, Ramp(0.8f + 0.2f * sin(t * 12.566371f)) * 1.1f, hot);

    float edge = pow(1f - saturate(abs(dot(n, Eye(p)))), 3.2f);
    float bend = 0.55f + 0.45f * sin((t + atan2(p.Y, p.X) * 0.3183099f) * 6.2831853f);
    color = color + Ramp(0.58f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.6f) * 0.35f) + Ramp(0.95f) * (smoothstep(0.45f, 0.8f, edge) * bend * P.Rim * 1.3f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float pull = Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f);
    return n * ((pull - 0.5f) * 0.022f * P.Intensity);
}

== shell EventHorizonBentLight add back | Bent light | Luz curvada
palette: #0a0220 #3a10a0 #8a3cff #d4a4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 4f, p.Z * 5f), 4f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.5f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.12f + a * 0.36f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.08f * (0.5f + w)) + float3(0f, 0.08f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
