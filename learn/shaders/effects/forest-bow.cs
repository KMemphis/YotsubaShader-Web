title: Forest Bow | Arco del bosque
model: bow
loop: 3

== surface ForestBow | Blessing | Bendición
palette: #12491a #2fb52f #9cf52a #ffd23a #fffbe0
controls: Intensity=0.8 Intensity|Intensidad, Veins=0.5 Vein width|Grosor de venas, Sparkle=0.5 Sparkles|Destellos

float StringMask(float3 p)
{
    float line = 0.153f + 0.096f * p.Y;
    return smoothstep(line - 0.07f, line - 0.04f, p.X) * (1f - smoothstep(0.87f, 0.93f, p.Y));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float power = P.Intensity;

    float d = abs(p.Y - 0.06f);
    float wave = pow(1f - frac(t * 2f - d * 1.6f), 3f);
    float breath = 0.5f + 0.5f * sin(t * 12.56637f);

    float4 color = tex * (0.7f + 0.6f * Light(n));
    color = color + Ramp(0.25f) * (0.18f * power);
    color = color + Ramp(0.5f) * (Fresnel(p, n) * 0.55f * power);

    float flow = Fbm3(float3(p.X * 6f, p.Y * 3f - d * 2f, p.Z * 6f), 32f);
    float4 tide = Ramp(saturate(0.35f + wave * 0.45f + (flow - 0.5f) * 1.2f));
    color = Mix(color, tide, saturate(wave * 0.75f * power));

    float wobble = Noise3(float3(p.X * 5f, p.Y * 5f, p.Z * 5f), 64f);
    float field = Noise3(float3(p.X * 16f + wobble * 2f, p.Y * 6f, p.Z * 16f - wobble * 2f), 64f);
    float vein = 1f - saturate(abs(field - 0.5f) * lerp(14f, 5f, P.Veins));
    float lit = saturate(vein * (0.45f + wave * 1.3f) * power * 1.3f);
    color = Mix(color, Ramp(saturate(0.55f + wave * 0.5f)), lit);

    float leaf = saturate((tex.Y - tex.X * 0.92f) * 14f) * saturate((tex.Y - tex.Z) * 8f);
    float4 glowLeaf = Ramp(saturate(0.3f + tex.Y * 0.5f + wave * 0.4f));
    glowLeaf = glowLeaf * (0.85f + 0.35f * breath + tex.Y * 0.5f);
    color = Mix(color, glowLeaf, leaf * saturate(power * 1.1f));

    float dust = Noise3(float3(p.X * 22f, p.Y * 22f - t * 16f, p.Z * 22f), 16f);
    float spark = smoothstep(0.76f, 0.9f, dust);
    color = color + Ramp(1f) * (spark * P.Sparkle * power * 1.2f);

    float cord = StringMask(p);
    float beamPulse = pow(1f - frac(t * 3f - d * 2f), 2f);
    float4 beam = Mix(Ramp(0.75f), Ramp(1f), saturate(0.45f + beamPulse));
    beam = beam * (1.15f + 0.35f * beamPulse);
    color = Mix(color, beam, cord * saturate(power * 1.4f));

    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float leafSide = 1f - smoothstep(-0.22f, 0f, p.X);
    float sway = sin(t * 12.56637f + p.Y * 9f);
    return float3(sway * 0.008f, 0f, sway * 0.016f) * (leafSide * P.Intensity);
}
