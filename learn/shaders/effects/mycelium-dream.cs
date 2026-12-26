title: Mycelium Dream | Sueño de micelio
model: mushrooms
loop: 5

== surface MyceliumDream | Glowing forest | Bosque luminoso
palette: #0b0a24 #4a2ab0 #18d8e0 #9affc8 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Glow=0.65 Glow|Brillo, Threads=0.6 Mycelium|Micelio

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
    float pulse = 0.5f + 0.5f * sin((p.Y * 1.4f - t * 2f) * 6.2831853f);

    float4 bark = Ramp(0.06f + lum * 0.34f) * (0.4f + 0.75f * Light(n)) + Ramp(0.5f) * (pow(shine, 3f) * 0.16f);
    float vein = abs(Noise3(float3(p.X * 9f, p.Y * 5f, p.Z * 9f), 64f) - 0.5f);
    float run = pow(0.5f + 0.5f * sin((p.Y * 1.8f - t + vein * 3f) * 6.2831853f), 4f);
    bark = bark + Mix(Ramp(0.28f), Ramp(0.5f), run) * (exp(-vein * 42f) * (0.3f + run * 1.2f) * P.Threads * 1.4f);

    float dots = smoothstep(0.16f, 0.08f, Voro(p * 26f).X);
    float4 cap = Ramp(0.42f + lum * 0.35f) * (0.55f + pulse * 0.6f) + Ramp(0.85f) * (dots * 0.4f) + Ramp(0.95f) * (pow(shine, 4f) * 0.35f);
    float4 color = Mix(bark, cap, orange * lerp(0.6f, 1f, P.Glow));
    color = Mix(color, Ramp(0.66f) * (0.3f + 0.5f * Light(n) + pulse * 0.25f), leaf);
    float4 spirit = Mix(Ramp(0.6f), Ramp(1f), smoothstep(0.55f, 0.85f, lum)) * (0.6f + 0.4f * Light(n) + 0.1f * pulse);
    color = Mix(color, spirit, ghost);

    float4 made = color + Ramp(0.45f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.75f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float high = smoothstep(0.3f, 0.9f, p.Y);
    return (float3(sin((p.Y + t) * 6.2831853f) * 0.02f * high, 0f, 0f) + n * (0.004f * sin((p.Y * 1.4f - t * 2f) * 6.2831853f))) * P.Intensity;
}

== shell MyceliumDreamSpores add all | Spores | Esporas
palette: #3a2ad0 #18c8e0 #7affd8 #d8fff0 #ffffff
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
    return n * 0.13f + float3(0f, 0.05f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 12f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.7f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.14f);
    float spark = 1f - 0.4f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.2f + s * 0.7f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}

== shell MyceliumDreamForestAura add back | Forest aura | Aura del bosque
palette: #0a0a3a #3a22a0 #1fb8d8 #9affd8 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 3f, p.Z * 5f), 3f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.38f);
    c.W = saturate(a * 0.75f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.04f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
