title: Tesla Kraken | Kraken Tesla
model: kraken
loop: 3

== surface TeslaKraken | Steel and coils | Acero y bobinas
palette: #0a0e16 #4a5a70 #3a8cff #a8e0ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Current=0.65 Current|Corriente, Copper=0.6 Copper|Cobre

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
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float green = smoothstep(0.08f, 0.22f, tex.Y - tex.X) * smoothstep(0.1f, 0.3f, tex.Y - tex.Z);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float reach = length(p - float3(0.1f, 0.2f, 0f));

    float4 steel = Ramp(0.08f + lum * 0.18f + shine * 0.1f) * (0.3f + shine * 1.15f) + Ramp(1f) * (pow(shine, 4f) * 0.4f);
    float turn = abs(frac(reach * 13f) - 0.5f) * 2f;
    float coil = smoothstep(0.35f, 0.5f, lum) * (1f - green);
    float4 copper = float4(0.95f, 0.46f, 0.22f, 1f) * (0.16f + shine * 1.05f) * (0.55f + 0.45f * turn);
    float4 color = Mix(steel, copper, coil * P.Copper * 1.5f);

    float ring = floor(reach * 13f) / 13f;
    float run = pow(frac(ring * 1.4f - t * 2f), 5f);
    float gap = smoothstep(0.35f, 0.05f, turn);
    color = color + Ramp(0.55f) * (gap * (0.1f + run * 1.4f) * P.Current * 1.3f) + Ramp(0.95f) * (gap * run * run * 0.7f);
    float bolt = Bolt(p * 5f, 3f, t);
    color = color + Ramp(0.7f) * ((exp(-bolt * 85f) + exp(-bolt * 15f) * 0.18f) * P.Current * 1.2f);
    float core = exp(-reach * 5f) * (0.75f + 0.25f * sin(t * 12.566371f));
    color = Mix(color, Ramp(0.78f + 0.2f * run) * 1.2f, green) + Ramp(0.52f) * (core * 0.35f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.3f) * 0.65f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = length(p - float3(0.1f, 0.2f, 0f));
    float run = pow(frac(reach * 1.4f - t * 2f), 6f) * smoothstep(1f, 0.9f, frac(reach * 1.4f - t * 2f));
    return n * (run * 0.02f * P.Current * P.Intensity);
}

== shell TeslaKrakenArcs add all | Arcs | Arcos
palette: #06205a #2a6aff #6ac0ff #d0f0ff #ffffff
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
    float3 q = p * 5f;
    float d = Bolt(q, 3f, t);

    float beat = floor(t * 12f);
    float on = step(1f - P.Density * 0.9f, Hash(float3(floor(p.X * 3f + 9f), beat, floor(p.Y * 3f + 9f))));
    float a = (exp(-d * 95f) + exp(-d * 18f) * 0.22f) * (0.12f + 0.88f * on);
    float4 c = Ramp(0.45f + a * 0.55f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return n * (0.06f * (0.6f + 0.8f * Noise3(p * 5f, 64f)));
}

== shell TeslaKrakenGlow add back | Glow | Resplandor
palette: #041444 #1a50c8 #4a9cff #b8e4ff #ffffff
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
    float4 c = Ramp(0.15f + a * 0.35f);
    c.W = saturate(a * 0.75f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.02f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
