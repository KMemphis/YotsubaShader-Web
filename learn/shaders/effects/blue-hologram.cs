title: Blue Hologram | Holograma azul
model: santa
loop: 4

== surface BlueHologram | Projection | Proyección
palette: #04204a #0a5aa8 #12a5dc #62e4ff #effdff
controls: Intensity=0.7 Intensity|Intensidad, Lines=0.5 Line density|Cantidad de líneas, Glitch=0.6 Signal glitches|Fallos de señal, Opacity=0.5 Solidity|Solidez

float Burst(float t, float moment, float width)
{
    return smoothstep(0f, 0.4f, saturate(1f - abs(t - moment) / width));
}

float Band(float y, float center, float size)
{
    return smoothstep(0f, 0.6f, saturate(1f - abs(y - center) / size));
}

float Tear(float y, float t)
{
    float a = Burst(t, 0.2f, 0.035f) * Band(y, -0.15f, 0.2f);
    float b = Burst(t, 0.27f, 0.025f) * Band(y, 0.25f, 0.14f);
    float c = Burst(t, 0.62f, 0.035f) * Band(y, -0.5f, 0.18f);
    float d = Burst(t, 0.68f, 0.025f) * Band(y, 0.62f, 0.2f);
    return a - b - c + d * 0.6f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float light = Light(n);
    float rim = Fresnel(p, n);

    float tone = skin.X * 0.4f + skin.Y * 0.45f + skin.Z * 0.15f;
    float detail = smoothstep(0.03f, 0.8f, tone);
    float shade = 0.1f + detail * 0.72f * (0.45f + 0.6f * light);

    float wave = 0.5f + 0.5f * cos((p.Y * lerp(14f, 40f, P.Lines) - t * 8f) * 6.2831853f);
    float lines = smoothstep(0.25f, 0.75f, wave);

    float scan = saturate(1f - abs(p.Y - (t * 3f - 1.5f)) * 6f);
    scan = scan * scan;

    float tear = saturate(abs(Tear(p.Y, t)) * P.Glitch * 1.5f);
    float grain = Hash(float3(floor(p.Y * 60f), floor(t * 48f), 3f));
    float flicker = 1f - 0.06f * (0.5f + 0.5f * sin(t * 69.11504f));

    float glow = shade * lerp(0.72f, 1.08f, lines) + rim * rim * 0.4f;
    glow = glow + scan * 0.3f + tear * (grain - 0.3f) * 0.6f;
    float4 holo = Ramp(saturate(glow * flicker));

    float alpha = lerp(0.3f, 0.72f, P.Opacity) + detail * 0.2f;
    alpha = alpha * lerp(0.6f, 1.1f, lines) + rim * 0.35f + scan * 0.3f;
    alpha = alpha * (1f - tear * grain * 0.5f);
    holo.W = saturate(alpha);

    float4 plain = skin * light;
    plain.W = 1f;
    return Mix(plain, holo, saturate(P.Intensity * 1.6f));
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float power = saturate(P.Intensity * 1.6f);
    float shift = Tear(p.Y, t) * 0.2f * P.Glitch;
    float scan = saturate(1f - abs(p.Y - (t * 3f - 1.5f)) * 6f);
    float sway = sin(p.Y * 5f - t * 12.56637f) * 0.006f;
    return float3(shift + sway, 0f, shift * 0.25f) * power + n * (scan * scan * 0.018f * power);
}

== shell BlueHologramLightEcho add front | Light echo | Eco de luz
palette: #021a40 #0750a0 #0c94d4 #48d8ff #d8faff
controls: Intensity=0.6 Intensity|Intensidad, Glitch=0.6 Signal glitches|Fallos de señal

float Burst(float t, float moment, float width)
{
    return smoothstep(0f, 0.4f, saturate(1f - abs(t - moment) / width));
}

float Signal(float t)
{
    float first = max(Burst(t, 0.2f, 0.045f), Burst(t, 0.27f, 0.035f));
    float second = max(Burst(t, 0.62f, 0.045f), Burst(t, 0.68f, 0.035f));
    return first - second;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float rim = Fresnel(p, n);
    float ghost = abs(Signal(t)) * P.Glitch;
    float lines = 0.5f + 0.5f * cos((p.Y * 12f - t * 4f) * 6.2831853f);
    float scan = saturate(1f - abs(p.Y - (t * 3f - 1.5f)) * 8f);
    float glow = rim * rim * (0.35f + 0.25f * lines);
    glow = glow + scan * scan * 0.2f + ghost * (0.1f + 0.2f * lines);
    float4 color = Ramp(saturate(0.45f + rim * 0.3f + scan * 0.2f));
    color.W = saturate(glow * P.Intensity);
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float shift = Signal(t) * P.Glitch * P.Intensity;
    float bend = 0.6f + 0.4f * sin(p.Y * 7f);
    return n * 0.014f + float3(-shift * bend * 0.16f, 0f, 0f);
}
