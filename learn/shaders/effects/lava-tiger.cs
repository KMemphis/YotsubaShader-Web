title: Lava Tiger | Tigre de lava
model: tiger
loop: 4

== surface LavaTiger | Rock and lava | Roca y lava
palette: #211d20 #d43008 #ff6f00 #ffb600 #fff07a
controls: Intensity=1 Intensity|Intensidad, Width=0.85 River width|Anchura de los ríos, Pulse=0.6 Pulse|Pulso

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Rivers(float3 p)
{
    float bend = Noise3(float3(p.X * 9f, p.Y * 9f, p.Z * 9f + 4f), 64f) - 0.5f;
    float field = Noise3(float3(p.X * 6f + bend, p.Y * 5f + bend, p.Z * 6f + 9f), 64f);
    return abs(field - 0.5f);
}

float LowBody(float3 p)
{
    return 1f - smoothstep(-0.2f, 0.08f, p.Y);
}

float Beat(float3 p, float t)
{
    return 0.5f + 0.5f * sin(t * 12.56637f + p.Z * 4f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float center = Lum(uv);

    float nearSum = 0f;
    float farSum = 0f;
    float darkest = center;
    float radius = lerp(0.001f, 0.006f, P.Width);
    for (int i = 0; i < 8; i++)
    {
        float a = i * 0.7853982f;
        float2 dir = float2(cos(a), sin(a));
        float s = Lum(uv + dir * radius);
        nearSum += s;
        darkest = min(darkest, s);
        farSum += Lum(uv + dir * (radius * 2.5f));
    }
    float wide = lerp(nearSum / 8f, darkest, 0.45f);
    float stripe = 1f - smoothstep(0.26f, 0.46f, min(center, wide));
    float stripeGlow = 1f - smoothstep(0.25f, 0.65f, farSum / 8f);

    float belly = smoothstep(0.15f, 0.7f, -n.Y);
    float low = saturate(max(LowBody(p), belly));
    float gap = Rivers(p);
    float size = lerp(0.025f, 0.095f, P.Width);
    float river = (1f - smoothstep(size * 0.6f, size, gap)) * low;
    float riverGlow = (1f - smoothstep(size, size + 0.16f, gap)) * low;

    float lava = saturate(max(stripe, river));
    float spill = saturate(max(stripeGlow, riverGlow));
    float power = saturate(P.Intensity * 1.4f);
    float beat = lerp(0.75f, lerp(0.45f, 1.1f, Beat(p, t)), P.Pulse);

    float warp = Noise3(float3(p.X * 5f, p.Y * 4f + t * 4f, p.Z * 5f), 4f);
    float flow = Fbm3(float3(p.X * 9f + warp * 1.5f, p.Y * 7f + t * 7f, p.Z * 9f + warp * 1.5f), 7f);
    float veins = smoothstep(0.3f, 0.68f, flow);
    float heat = saturate(0.36f + veins * 0.42f + (beat - 0.5f) * 0.34f);
    heat = heat * lerp(0.65f, 1f, lava);

    float grain = Fbm3(float3(p.X * 16f, p.Y * 16f, p.Z * 16f), 64f);
    float chips = smoothstep(0.35f, 0.6f, grain);
    float4 rock = Ramp(0f) * (Light(n) * lerp(0.55f, 1.6f, chips));
    rock = rock + skin * (0.06f * Light(n));

    float bounce = spill * 0.5f + 0.1f + Fresnel(p, n) * 0.22f;
    rock = rock + Ramp(0.38f) * (bounce * beat * power * lerp(0.6f, 1.1f, chips));

    float4 molten = Ramp(heat) * lerp(1f, 1.2f, beat);
    float4 color = Mix(rock, molten, lava * power);
    color.W = skin.W;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float river = (1f - smoothstep(0.02f, 0.14f, Rivers(p))) * LowBody(p);
    float beat = Beat(p, t);
    float swell = Noise3(float3(p.X * 4f, p.Y * 4f + t * 4f, p.Z * 4f), 4f);
    float push = swell * 0.014f + beat * 0.009f * P.Pulse + river * (0.003f + 0.008f * beat);
    return n * (push * P.Intensity);
}
