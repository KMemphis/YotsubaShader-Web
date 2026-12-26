title: Thunderclap Fan | Abanico del trueno
model: fan
loop: 3

== surface ThunderclapFan | Charged steel | Acero cargado
palette: #06061a #241f7a #6a4dff #c3a8ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Bolts=0.65 Bolts|Rayos, Charge=0.6 Charge|Carga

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
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = length(d) / 1.42f;
    float angle = atan2(d.X, d.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2.2f)));
    float line = smoothstep(0.07f, 0.24f, Edge(uv, 0.0015f));
    float4 steel = Ramp(0.05f + shine * 0.2f) * (0.45f + shine * 0.9f) + Ramp(0.7f) * (pow(shine, 4f) * 0.35f);

    float beat = floor(t * 9f);
    float blade = floor(angle * 4.5f);
    float jag = (Noise3(float3(reach * 9f, blade * 7f + beat * 3f, 2f), 64f) - 0.5f) * 0.42f + (Noise3(float3(reach * 26f, blade * 5f + beat * 3f, 8f), 64f) - 0.5f) * 0.24f;
    float off = abs(frac(angle * 4.5f) - 0.5f + jag);
    float on = step(1f - P.Bolts * 0.85f, Hash(float3(blade + 30f, beat, 5f)));
    float head = smoothstep(0f, 0.1f, frac(t * 9f) * 1.6f + 0.1f - reach);
    float bolt = (exp(-off * 60f) + exp(-off * 11f) * 0.3f) * on * head * smoothstep(0.14f, 0.32f, reach);
    float web = exp(-Bolt(p * 5f, 3f, t) * 60f) * 0.5f;

    float charge = P.Charge * (0.35f + 0.65f * (0.5f + 0.5f * sin((reach * 2f - t * 3f) * 6.2831853f)));
    float4 color = steel + Ramp(0.52f) * (line * charge * 1.1f) + Ramp(0.6f) * (web * P.Bolts);
    color = color + Ramp(0.55f + 0.45f * saturate(bolt)) * (bolt * 1.25f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.55f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    return float3(0f, 0f, sin((t * 4f + p.X * 2f) * 6.2831853f) * 0.006f * reach * P.Intensity);
}

== shell ThunderclapFanArcs add all | Arcs | Arcos
palette: #1a1260 #4a2cff #8f6bff #d8c4ff #ffffff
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
    float a = (exp(-d * 65f) + exp(-d * 18f) * 0.22f) * (0.12f + 0.88f * on);
    float4 c = Ramp(0.45f + a * 0.55f);
    c.W = saturate(a * 1.1f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return n * (0.06f * (0.6f + 0.8f * Noise3(p * 5f, 64f)));
}
