title: Storm Wolf | Lobo de tormenta
model: wolf
loop: 2.4

== surface StormWolf | Storm | Tormenta
palette: #02040c #0a2a8a #0a78ff #48e4ff #eefeff
controls: Intensity=0.75 Lightning|Rayos, Darkness=0.65 Darkness|Oscuridad, MaskGlow=0.75 Mask and eye glow|Brillo de máscara y ojos

float Surge(float3 p, float t)
{
    float h = p.Y + Noise3(p * 3f, 32f) * 0.22f;
    float w = frac(h * 0.65f - t * 2f);
    return smoothstep(0.55f, 0.95f, w) * (1f - smoothstep(0.95f, 1f, w));
}

float Bolt(float3 p, float scale, float jump, float width)
{
    float3 q = p * scale + float3(jump * 3.17f, jump * 1.73f, jump * 2.41f);
    float bend = Noise3(q * 2.3f, 64f) - 0.5f;
    float v = Noise3(q + float3(bend, bend * 0.6f, -bend) * 1.1f, 64f);
    return 1f - saturate(abs(v - 0.5f) / width);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = dot(float3(tex.X, tex.Y, tex.Z), float3(0.3f, 0.59f, 0.11f));

    float4 skin = tex * (Light(n) * lerp(0.85f, 0.28f, P.Darkness));
    skin = Mix(skin, Ramp(0.2f) * (lum * 0.8f), 0.3f);
    float rim = Fresnel(p, n);
    float4 color = skin + Ramp(0.5f) * (rim * rim * 0.45f);

    float jump = floor(t * 14f);
    float surge = Surge(p, t);
    float claws = 1f - smoothstep(-0.7f, -0.35f, p.Y);
    float power = saturate(0.2f + surge * 1.2f + claws * 0.7f);

    float big = Bolt(p, 3.6f, jump, 0.07f);
    float small = Bolt(p, 8f, jump + 5f, 0.07f) * saturate(surge * 1.5f + claws);
    float line1 = max(big, small * 0.8f);
    float halo = Bolt(p, 3.6f, jump, 0.24f);

    float amount = P.Intensity * 1.35f;
    color = color + Ramp(0.5f) * (halo * halo * power * amount * 0.7f);
    color = Mix(color, Ramp(0.6f + line1 * 0.4f), saturate(line1 * line1 * power * amount * 1.8f));
    color = color + Ramp(0.5f) * (surge * 0.18f * P.Intensity);

    float spark = step(0.66f, Noise3(p * 14f + float3(jump * 5.3f, 0f, jump * 2.9f), 64f));
    color = color + Ramp(0.75f) * (claws * spark * P.Intensity * 0.9f);

    float head = smoothstep(0.17f, 0.25f, p.Y) * (1f - smoothstep(0.55f, 0.63f, p.Y)) * smoothstep(0.12f, 0.24f, p.Z) * (1f - smoothstep(0.2f, 0.3f, abs(p.X)));
    float bone = head * smoothstep(0.3f, 0.52f, lum) * smoothstep(-0.12f, 0f, tex.X - tex.Z);
    float eyes = head * smoothstep(0.12f, 0.28f, tex.Z - tex.X);
    float beat = 0.85f + 0.15f * sin(t * 25.13274f);
    float4 maskColor = Ramp(saturate(0.55f + lum * 0.55f)) * (0.55f + lum * 0.65f);
    color = Mix(color, maskColor, saturate(bone * P.MaskGlow * 1.25f * beat));
    color = Mix(color, Ramp(0.95f) * (1.1f + 0.2f * beat), saturate(eyes * P.MaskGlow * 1.6f));

    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float surge = Surge(p, t);
    float shake = sin(t * 113.09734f + p.Y * 9f);
    return normalize(p + float3(0f, 0.001f, 0f)) * (surge * shake * 0.012f * P.Intensity);
}
