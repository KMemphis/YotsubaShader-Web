title: Lantern Night | Noche de farolillos
model: fortress
loop: 6

== surface LanternNight | Festival night | Noche de fiesta
palette: #4a64b8 #ff4f9a #ffb238 #27e0d2 #fff1c4
controls: Intensity=0.75 Light glow|Brillo de luces, Night=0.7 Nightfall|Anochecer

float4 Lantern(float k)
{
    float s = frac(k) * 3f;
    float4 c = Mix(P.Color1, P.Color2, saturate(s));
    c = Mix(c, P.Color3, saturate(s - 1f));
    return Mix(c, P.Color1, saturate(s - 2f));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float tau = 6.2831853f;
    float4 skin = BaseColor(uv);
    float r = skin.X;
    float g = skin.Y;
    float b = skin.Z;
    float lum = dot(float3(r, g, b), float3(0.3f, 0.59f, 0.11f));
    float high = max(r, max(g, b));
    float low = min(r, min(g, b));
    float sat = (high - low) / max(high, 0.02f);

    float4 day = skin * Light(n);
    float4 moon = Mix(float4(1f, 1f, 1f, 1f), P.Color0, 0.9f);
    float4 dusk = skin * moon * (0.45f + 0.65f * Light(n)) + P.Color0 * 0.05f;
    dusk = dusk + P.Color0 * (Fresnel(p, n) * 0.22f);
    float4 color = Mix(day, dusk, lerp(0.35f, 1f, P.Night));

    float village = smoothstep(-0.55f, -0.42f, p.Y) * (1f - smoothstep(0.42f, 0.55f, p.Y));
    village *= smoothstep(-0.2f, 0f, p.Z) * (1f - smoothstep(0.45f, 0.62f, p.X));
    float wall = 1f - smoothstep(0.35f, 0.65f, abs(n.Y));
    float warm = smoothstep(0.22f, 0.38f, r - b) * smoothstep(0.4f, 0.5f, g / max(r, 0.02f));
    warm *= 1f - smoothstep(0.55f, 0.7f, lum);
    float hollow = (1f - smoothstep(0.13f, 0.24f, lum)) * step(g, r) * step(b, g * 1.05f);
    float window = saturate(max(warm, hollow * 0.85f)) * village * wall;
    float flicker = 0.9f + 0.1f * sin(tau * t * 3f + Noise3(p * 14f, 64f) * 18f);
    float4 gold = Mix(P.Color2, P.Color4, saturate(lum * 1.6f));
    float lit = saturate(window * P.Intensity * 1.5f);
    color = Mix(color, gold * (flicker * (0.95f + lum * 0.5f)), lit);

    float spill = village * smoothstep(0.45f, 0.75f, Noise3(p * 7f, 64f));
    color = color + P.Color2 * skin * (spill * 0.35f * P.Intensity);

    float red = smoothstep(0.16f, 0.27f, r - g) * smoothstep(0.35f, 0.5f, sat);
    float balloon = red * smoothstep(0.08f, 0.16f, p.Y);
    float4 paper = Lantern(t + p.Y * 1.7f + p.X * 1.3f);
    float inner = 0.75f + 0.55f * saturate(lum * 1.8f);
    float breathe = 0.92f + 0.08f * sin(tau * t * 2f + p.Y * 9f);
    float4 glow = paper * (inner * breathe);
    glow = Mix(glow, P.Color4, (1f - Fresnel(p, n)) * 0.25f);
    color = Mix(color, glow, saturate(balloon * (0.3f + P.Intensity)));

    float water = smoothstep(0.07f, 0.18f, b - r) * smoothstep(0.03f, 0.12f, g - r) * (1f - smoothstep(-0.1f, 0.05f, p.Y));
    float waveA = sin(p.X * 38f + p.Z * 17f + tau * t * 2f);
    float waveB = sin(p.Z * 45f - p.X * 21f - tau * t * 3f);
    float ripple = saturate(0.5f + 0.25f * (waveA + waveB));
    float4 pool = P.Color3 * (0.45f + 0.55f * ripple);
    pool = Mix(pool, P.Color4, pow(ripple, 5f) * 0.85f);
    color = Mix(color, pool, saturate(water * (0.4f + P.Intensity)));

    color.W = 1f;
    return color;
}
