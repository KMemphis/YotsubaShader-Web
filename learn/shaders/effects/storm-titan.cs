title: Storm Titan | Titán de la tormenta
model: warrior
loop: 3

== surface StormTitan | Charged armor | Armadura cargada
palette: #060c1c #1f3f78 #28a8ff #a8ecff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Bolts=0.65 Bolts|Rayos, Runes=0.6 Runes|Runas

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
    float plume = smoothstep(0.4f, 0.46f, p.Y) * smoothstep(-0.27f, -0.33f, p.X);
    float red = smoothstep(0.08f, 0.16f, tex.X - tex.Y) * smoothstep(0.34f, 0.22f, lum);
    float flesh = smoothstep(0.1f, 0.2f, tex.X - tex.Z) * smoothstep(0.3f, 0.4f, lum) * (1f - plume);
    float beat = floor(t * 6f);
    float flash = exp(-frac(t * 6f) * 3.2f) * step(0.3f, Hash(float3(beat, 2f, 5f)));

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));
    float4 plate = Ramp(0.1f + lum * 0.3f + shine * 0.12f) * (0.35f + shine * 1.15f) + Ramp(0.95f) * (pow(shine, 4f) * 0.4f);

    float cloud = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 3f, p.Z * 5f), 3f);
    float puff = smoothstep(0.3f, 0.7f, cloud);
    float4 cape = Ramp(0.05f + puff * 0.35f) * (0.4f + 0.7f * Light(n)) + Ramp(0.6f) * (flash * puff * 0.8f);
    float4 color = Mix(plate, cape, red);

    float rune = smoothstep(0.88f, 0.96f, 1f - abs(frac(Noise3(p * 6f + float3(9f, 9f, 9f), 64f) * 6f) - 0.5f) * 2f);
    float pulse = 0.45f + 0.55f * sin((p.Y * 1.5f - t * 2f) * 6.2831853f);
    float4 body = tex * float4(0.72f, 0.85f, 1.05f, 1f) * (Light(n) * 1.3f) + Ramp(0.58f) * (rune * (0.5f + pulse * 0.6f) * P.Runes * 1.5f);
    color = Mix(color, body, flesh);

    float bolt = Bolt(p * 4.4f, 3f, t);
    color = color + Ramp(0.72f) * ((exp(-bolt * 85f) + exp(-bolt * 15f) * 0.2f) * P.Bolts * (1.35f - flesh * 0.8f));
    float hot = saturate(plume + smoothstep(0.3f, 0.55f, tex.X - tex.Z) * smoothstep(0.3f, 0.45f, tex.X));
    color = Mix(color, Ramp(0.7f + flash * 0.3f) * 1.15f, hot * (1f - flesh * 0.75f));

    float4 made = color + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.3f) * (0.6f + flash * 0.4f));
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float back = smoothstep(0f, -0.2f, p.Z) * smoothstep(0.3f, -0.4f, p.Y);
    return float3(sin((p.Y * 1.2f + t) * 6.2831853f) * 0.016f, 0f, 0f) * (back * P.Intensity);
}

== shell StormTitanArcs add all | Arcs | Arcos
palette: #06225a #1a7ae8 #4ad0ff #c0f4ff #ffffff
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
    c.W = saturate(a * 0.9f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return n * (0.06f * (0.6f + 0.8f * Noise3(p * 5f, 64f)));
}

== shell StormTitanGlow add back | Glow | Resplandor
palette: #041a44 #0f62c8 #30b8ff #b0eeff #ffffff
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
    c.W = saturate(a * 0.7f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
