title: Threadweave Tiger | Tigre de hebras
model: tiger
loop: 4

== surface ThreadweaveTiger | Living weave | Tejido vivo
palette: #021410 #07553c #16c47a #8dffb0 #f4ffe0
controls: Intensity=0.8 Intensity|Intensidad, Pulse=0.65 Pulse|Pulso, Weave=0.6 Weave fineness|Finura del tejido

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float RoomLight(float3 r)
{
    float sky = 0.10f + 0.28f * smoothstep(-0.3f, 0.9f, r.Y);
    float key = smoothstep(0.62f, 0.86f, dot(r, normalize(float3(0.55f, 0.65f, 0.62f))));
    float strip = smoothstep(0.17f, 0.05f, abs(r.X + 0.62f)) * smoothstep(-0.5f, 0.1f, r.Y);
    float low = smoothstep(0.12f, 0.02f, abs(r.Y + 0.32f)) * 0.28f;
    return sky + key * 0.95f + strip * 0.6f + low;
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float stripe = 1f - smoothstep(0.24f, 0.46f, lum);
    float count = lerp(12f, 30f, P.Weave);
    float bend = Noise3(p * 4f, 64f) - 0.5f;
    float u = (p.Y + p.X * 0.7f + bend * 0.25f) * count;
    float v = (p.Z * 0.9f - p.Y * 0.5f + p.X * 1.1f + bend * 0.25f) * count;
    float a = 1f - abs(frac(u) - 0.5f) * 2f;
    float b = 1f - abs(frac(v) - 0.5f) * 2f;

    float over = step(0.5f, frac((floor(u) + floor(v)) * 0.5f + 0.25f));
    float top = lerp(max(a, b * 0.72f), max(b, a * 0.72f), over);
    float id = lerp(floor(u), floor(v) + 40f, step(a, b));
    float tone = Hash(float3(id, 3f, 7f));
    float round = smoothstep(0.12f, 0.85f, top);
    float3 c = normalize(n + float3(0.35f * (a - b), 0.3f * (b - a), 0f));
    float shine = RoomLight(reflect(-Eye(p), c));

    float run = frac(id * 0.37f + p.Z * 0.45f - t);
    float pulse = pow(run, 14f) + pow(frac(run + 0.5f), 22f) * 0.6f;
    float4 thread = Ramp(0.16f + tone * 0.2f + lum * 0.12f) * (round * (0.45f + shine * 0.8f));
    float4 color = thread + Ramp(0.52f) * (stripe * round * (0.55f + 0.35f * sin((t * 2f + p.Z) * 6.2831853f)));
    color = color + Ramp(0.86f) * (pulse * round * P.Pulse * lerp(1.5f, 0.35f, smoothstep(0.55f, 0.75f, p.Z))) + Ramp(0.6f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.9f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = sin((p.Y * 1.6f + p.Z - t) * 6.2831853f);
    return n * (w * 0.009f * P.Intensity);
}

== shell ThreadweaveTigerLooseStrands add all | Loose strands | Hebras sueltas
palette: #04301f #0f9a5e #36f09a #b8ffc8 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Amount=0.6 Amount|Cantidad

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3f, p.Y * 3f - t * 3f, p.Z * 3f), 3f) - 0.5f;

    float a = abs(frac((p.Y + p.X * 0.6f + w * 0.35f) * 3.2f) - 0.5f);
    float b = abs(frac((p.Y - p.Z * 0.7f - w * 0.45f) * 2.56f + 0.3f) - 0.5f);
    float lit = 0.45f + 0.55f * sin((p.Y * 1.5f + w - t * 2f) * 6.2831853f);
    float s = (exp(-a * 75f) + exp(-b * 75f)) * (0.3f + saturate(lit)) * P.Amount * 1.4f * smoothstep(0.8f, 0.5f, p.Z);
    float4 c = Ramp(0.35f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.07f * (0.7f + 0.5f * sin((p.Y * 2f - t) * 6.2831853f)));
}
