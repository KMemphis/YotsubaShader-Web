title: Crimson Beast | Bestia carmesí
model: beast
loop: 1.4

== surface CrimsonBeast | Crimson overload | Sobrecarga carmesí
palette: #3a0206 #b00610 #ff1a0a #ff6a0c #ffdc8a
controls: Intensity=0.8 Intensity|Intensidad, Width=0.55 Seam width|Grosor de vetas, Rim=0.75 Red rim|Borde rojo

float Beat(float t)
{
    float a = abs(frac(t + 0.35f) - 0.5f) * 11f;
    float b = abs(frac(t + 0.13f) - 0.5f) * 11f;
    return saturate(exp(-a * a) + exp(-b * b) * 0.7f);
}

float Seams(float3 p, float width)
{
    float3 warp = float3(Noise3(p * 3f, 64f), Noise3(p * 3f + float3(7.1f, 3f, 1.7f), 64f), Noise3(p * 3f + float3(2.3f, 9f, 5.2f), 64f));
    float3 q = p + (warp - 0.5f) * 0.35f;
    float first = abs(Noise3(q * float3(5f, 7f, 5f), 64f) - 0.5f);
    float second = abs(Noise3(q * 9f + float3(11f, 5f, 3f), 64f) - 0.5f);
    float wide = 1f - smoothstep(width * 0.3f, width, first);
    float thin = 1f - smoothstep(width * 0.2f, width * 0.6f, second);
    return saturate(wide + thin * 0.65f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float power = P.Intensity;

    float beat = Beat(t - length(p) * 0.14f);
    float4 tex = BaseColor(uv);

    float shine = pow(saturate(dot(n, normalize(float3(0.4f, 0.7f, 0.6f)))), 20f);
    float4 color = tex * (Light(n) * lerp(1f, 0.75f, power));
    color = color + Ramp(0.25f) * (shine * 0.35f * power);

    float seam = Seams(p, lerp(0.025f, 0.12f, P.Width));
    float flow = Noise3(float3(p.X * 6f, p.Y * 6f - t * 6f, p.Z * 6f), 6f);
    float heat = saturate(0.28f + (flow - 0.35f) * 0.9f + beat * 0.55f);
    float4 molten = Ramp(heat) * (0.85f + beat * 0.55f);
    float amount = seam * saturate(power * 1.3f);

    float halo = Seams(p, lerp(0.07f, 0.22f, P.Width));
    color = color + Ramp(0.3f) * (halo * (0.12f + beat * 0.3f) * power);
    color = Mix(color, molten, amount);

    float red = smoothstep(0.08f, 0.28f, tex.X - max(tex.Y, tex.Z));
    float4 blaze = Ramp(saturate(0.45f + tex.X * 0.35f + beat * 0.35f)) * (1f + beat * 0.6f);
    color = Mix(color, blaze, red * saturate(power * 1.25f));

    float edge = Fresnel(p, n);
    float rim = smoothstep(0.35f, 0.9f, edge);
    color = Mix(color, Ramp(0.5f + beat * 0.15f) * (1f + beat * 0.35f), saturate(rim * P.Rim * (0.8f + beat * 0.3f)) * saturate(power * 2f));
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float beat = Beat(t - length(p) * 0.14f);
    return normalize(p + float3(0f, 0.001f, 0f)) * (beat * 0.022f * P.Intensity);
}
