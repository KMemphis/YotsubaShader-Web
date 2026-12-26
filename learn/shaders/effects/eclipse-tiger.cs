title: Eclipse Tiger | Tigre del eclipse
model: tiger
loop: 4

== surface EclipseTiger | Eclipse hide | Piel de eclipse
palette: #0b0710 #7a1e08 #ff6a0a #ffc04a #fff4d0
controls: Intensity=0.8 Intensity|Intensidad, Heat=0.6 Stripe heat|Calor de las rayas, Corona=0.6 Corona|Corona

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float3 Bump(float3 p, float3 n, float freq, float amount)
{
    float3 q = p * freq;
    float c = Noise3(q, 64f);
    float x = Noise3(q + float3(0.35f, 0f, 0f), 64f) - c;
    float y = Noise3(q + float3(0f, 0.35f, 0f), 64f) - c;
    float z = Noise3(q + float3(0f, 0f, 0.35f), 64f) - c;
    return normalize(n - float3(x, y, z) * amount);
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

float Stripe(float2 uv, float r)
{
    float s = Lum(uv + float2(r, 0f)) + Lum(uv - float2(r, 0f)) + Lum(uv + float2(0f, r)) + Lum(uv - float2(0f, r));
    return s * 0.25f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float core = 1f - smoothstep(0.22f, 0.44f, min(lum, Stripe(uv, 0.002f)));
    float halo = 1f - smoothstep(0.3f, 0.78f, Stripe(uv, 0.007f));

    float3 b = Bump(p, n, 26f, 0.35f);
    float3 r = reflect(-Eye(p), b);
    float fur = smoothstep(0.35f, 0.95f, lum);
    float4 body = Ramp(0.02f) * (0.5f + 0.5f * Light(n)) + Ramp(0.3f) * (RoomLight(r) * 0.16f) + Ramp(0.95f) * (pow(RoomLight(r), 3f) * 0.16f * fur);

    float warp = Noise3(float3(p.X * 7f, p.Y * 7f - t * 4f, p.Z * 7f), 4f);
    float flow = Fbm3(float3(p.X * 14f + warp * 2f, p.Y * 12f - t * 8f, p.Z * 14f + warp), 8f);
    float wave = 0.5f + 0.5f * sin((t * 2f - p.Z * 0.7f) * 6.2831853f);
    float heat = saturate(0.34f + flow * 0.42f + wave * 0.2f + (P.Heat - 0.6f) * 0.5f);
    float4 fire = Ramp(heat) * 1.08f;

    float rim = pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f);
    float streak = smoothstep(0.25f, 0.75f, Noise3(float3(p.X * 9f, p.Y * 5f - t * 6f, p.Z * 9f), 6f));
    float4 color = body + Ramp(0.42f) * (halo * (0.35f + 0.3f * wave)) + Ramp(0.62f) * (rim * (0.35f + 0.75f * streak) * P.Corona * 1.5f);

    float4 made = Mix(color, fire, core);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * ((0.004f + 0.006f * sin((t - p.Z * 0.6f) * 6.2831853f)) * P.Intensity);
}

== shell EclipseTigerSolarCorona add back | Solar corona | Corona solar
palette: #1a0502 #a82a04 #ff7a12 #ffb040 #fff3cf
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 6f, p.Z * 6f), 6f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.5f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.18f + a * 0.4f);
    c.W = saturate(a * 1.3f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 6f, p.Z * 4f), 6f);
    return (n * (0.09f * (0.5f + w)) + float3(0f, 0.12f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell EclipseTigerEmbers add all | Embers | Ascuas
palette: #3a0c02 #c23a06 #ff8a1e #ffd070 #fff6dc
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
    return n * 0.14f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 8f, q.Z), 8f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
