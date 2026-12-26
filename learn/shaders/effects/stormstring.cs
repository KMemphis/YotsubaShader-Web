title: Stormstring | Cuerda de tormenta
model: bow
loop: 3

== surface Stormstring | Charged metal | Metal cargado
palette: #0a0f16 #2b3e50 #18c8ff #9bf3ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Charge=0.65 Charge|Carga, Bolts=0.6 Bolts|Rayos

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

float Bolt(float3 q, float period, float t)
{
    float a = Noise3(float3(q.X * 1.7f + 5f, q.Y * 1.7f - t * period, q.Z * 1.7f), period) - 0.5f;
    float b = Noise3(float3(q.X * 4.3f, q.Y * 4.3f + t * period * 2f, q.Z * 4.3f + 3f), period * 2f) - 0.5f;
    float s = Noise3(float3(q.X + a * 1.5f + b * 0.5f, q.Y + b * 0.8f + t * period, q.Z + a * 1.2f - b * 0.4f), period);
    return abs(s - 0.5f);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float side = abs(p.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float4 metal = Ramp(0.06f + shine * 0.2f + lum * 0.12f) * (0.5f + shine * 1.1f) + Ramp(0.95f) * (pow(shine, 4f) * 0.4f);

    float cellId = floor(side * 15f);
    float inside = abs(frac(side * 15f) - 0.5f);
    float window = smoothstep(0.32f, 0.26f, inside) * smoothstep(0.35f, 0.65f, Noise3(float3(p.X * 10f, cellId * 3.1f, p.Z * 10f), 64f) + 0.12f);
    float fill = smoothstep(0f, 0.12f, frac(t + cellId / 15f) - 0.25f) * smoothstep(1f, 0.85f, frac(t + cellId / 15f));
    float4 color = metal + Ramp(0.52f) * (window * (0.16f + fill) * P.Charge * 1.35f) + Ramp(0.9f) * (window * pow(fill, 3f) * smoothstep(0.2f, 0f, inside) * 0.7f);
    float bolt = Bolt(p * 6f, 4f, t);
    color = color + Ramp(0.75f) * ((exp(-bolt * 75f) + exp(-bolt * 16f) * 0.2f) * P.Bolts);
    color = color + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.7f);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, side);
    float crackle = 0.75f + 0.25f * Hash(float3(floor(p.Y * 30f + 40f), floor(t * 18f), 2f));
    color = Mix(color, Ramp(0.92f) * crackle * 1.2f, cord);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.4f, abs(p.Y));
    float jag = Noise3(float3(p.Y * 9f, floor(t * 14f) * 2.7f, 3f), 64f) - 0.5f;
    return float3(jag * 0.07f * cord, 0f, jag * 0.05f * cord) * P.Intensity;
}

== shell StormstringArcs add all | Arcs | Arcos
palette: #062a4a #0a86d8 #3fdcff #c0f8ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Density=0.55 Bolt density|Cantidad de rayos

float Bolt(float3 q, float period, float t)
{
    float a = Noise3(float3(q.X * 1.7f + 5f, q.Y * 1.7f - t * period, q.Z * 1.7f), period) - 0.5f;
    float b = Noise3(float3(q.X * 4.3f, q.Y * 4.3f + t * period * 2f, q.Z * 4.3f + 3f), period * 2f) - 0.5f;
    float s = Noise3(float3(q.X + a * 1.5f + b * 0.5f, q.Y + b * 0.8f + t * period, q.Z + a * 1.2f - b * 0.4f), period);
    return abs(s - 0.5f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p * 6f;
    float d = Bolt(q, 3f, t);

    float beat = floor(t * 12f);
    float on = step(1f - P.Density * 0.9f, Hash(float3(floor(p.X * 3f + 9f), beat, floor(p.Y * 3f + 9f))));
    float a = (exp(-d * 60f) + exp(-d * 18f) * 0.22f) * (0.12f + 0.88f * on);
    float4 c = Ramp(0.45f + a * 0.55f);
    c.W = saturate(a * 1.1f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return n * (0.055f * (0.6f + 0.8f * Noise3(p * 5f, 64f)));
}

== shell StormstringGlow add back | Glow | Resplandor
palette: #04203a #0a78c8 #28c8ff #a8f2ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 7f, p.Y * 4.9f - t * 5f, p.Z * 7f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.2f + a * 0.3f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, 0.02f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
