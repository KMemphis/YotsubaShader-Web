title: Thunder Empress | Emperatriz del trueno
model: dancer
loop: 3

== surface ThunderEmpress | Electric silk | Seda eléctrica
palette: #0c0524 #3f1a9c #9a4dff #e0c0ff #fffce8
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

float Skin(float4 c)
{
    float warm = smoothstep(0.015f, 0.07f, c.X - c.Z) * smoothstep(-0.005f, 0.03f, c.X - c.Y);
    float light = smoothstep(0.32f, 0.5f, c.X) * smoothstep(0.62f, 0.45f, (c.X - c.Z) / max(c.X, 0.01f));
    return warm * light;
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
    float warm = saturate((tex.X - tex.Z) * 5f);
    float metal = smoothstep(0.25f, 0.6f, warm * 0.8f + smoothstep(0.35f, 0.6f, lum) * 0.6f);
    float beat = floor(t * 6f);
    float flash = exp(-frac(t * 6f) * 3f) * step(0.35f, Hash(float3(beat, 3f, 9f)));

    float bolt = Bolt(p * 4.2f, 3f, t);
    float arc = exp(-bolt * 80f) + exp(-bolt * 14f) * 0.22f;
    float4 silk = Ramp(0.05f + lum * 0.55f) * (0.35f + 1.1f * Light(n)) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.7f);
    silk = silk + Ramp(0.72f) * (arc * P.Bolts * 1.35f);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float4 plate = Ramp(0.66f + shine * 0.3f) * (0.12f + shine * 0.95f) + Ramp(0.5f) * (flash * 0.25f);
    float line = smoothstep(0.1f, 0.3f, Edge(uv, 0.0013f));
    float run = pow(0.5f + 0.5f * sin((p.Y * 1.6f + t * 2f) * 6.2831853f), 6f);
    float4 color = Mix(silk, plate, metal) + Ramp(0.62f) * (line * (0.15f + run + flash * 0.4f) * P.Charge);

    float3 q = p - float3(0.13f, 0.12f, 0.2f);
    float r = length(q);
    float ring = exp(-abs(r - 0.09f - 0.03f * frac(t * 2f)) * 70f) * (1f - frac(t * 2f));
    color = color + Ramp(0.62f) * (exp(-r * 11f) * P.Charge * 0.7f) + Ramp(0.92f) * (ring * P.Charge);
    float skin = Skin(tex) * smoothstep(0.5f, 0.6f, p.Y);
    float4 face = tex * float4(1.16f, 1f, 0.94f, 1f) * (Light(n) * 1.5f) + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.4f + flash * 0.08f);

    float4 made = Mix(color, face, skin);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float hem = smoothstep(0.1f, -0.5f, p.Y) * smoothstep(-0.95f, -0.6f, p.Y);
    return float3(sin((t * 2f + p.Y) * 6.2831853f) * 0.012f, 0f, 0f) * (hem * P.Intensity);
}

== shell ThunderEmpressArcs add all | Arcs | Arcos
palette: #1c0a5a #5a2cff #a86bff #e4ccff #ffffff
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

== shell ThunderEmpressAura add back | Aura | Aura
palette: #12063a #4a1cc8 #9a55ff #e0c4ff #ffffff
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
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.35f);
    c.W = saturate(a * 0.75f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.04f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
