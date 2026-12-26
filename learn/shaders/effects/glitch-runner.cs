title: Glitch Runner | Corredora glitch
model: runner
loop: 3

== surface GlitchRunner | Broken signal | Señal rota
palette: #0a0a1a #ff1f5a #17e8ff #f6ff3a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Split=0.6 Split|Separación, Blocks=0.6 Blocks|Bloques

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float beat = floor(t * 12f);
    float row = Hash(float3(floor(p.Y * 16f + 40f), beat, 2f));
    float jump = step(0.72f, row) * P.Split;
    float off = 0.0035f + jump * 0.014f;

    float red = BaseColor(uv + float2(off, 0f)).X;
    float4 mid = BaseColor(uv);
    float blue = BaseColor(uv - float2(off, 0f)).Z;
    float light = Light(n) * 1.15f;
    float4 color = float4(red * light, mid.Y * light, blue * light, 1f);
    float ghost = Lum(uv + float2(off * 1.6f, 0f)) - Lum(uv - float2(off * 1.6f, 0f));
    color = color + Ramp(0.25f) * (saturate(ghost) * 1.3f) + Ramp(0.5f) * (saturate(-ghost) * 1.3f);

    float2 g = Planar(p, n) * 20f;
    float zone = step(0.62f, Noise3(float3(p.X * 3f, p.Y * 3f, p.Z * 3f + beat * 1.7f), 64f) + (P.Blocks - 0.5f) * 0.2f);
    float pick = Hash(float3(floor(g.X) + 90f, floor(g.Y * 2f) + 90f, beat));
    float bit = step(0.5f, Hash(float3(floor(g.X * 4f) + 90f, floor(g.Y * 6f) + 90f, beat + 3f)));
    float4 dead = Ramp(floor(pick * 4.99f) * 0.25f) * (0.35f + 0.75f * bit);
    color = Mix(color, dead, zone * step(0.45f, pick));

    float scan = 0.82f + 0.18f * sin(p.Y * 260f);
    float roll = exp(-abs(frac(p.Y * 0.5f + t) - 0.5f) * 22f);
    color = color * scan + Ramp(0.5f) * (roll * 0.35f) + Ramp(1f) * (jump * step(0.965f, row) * 0.6f);
    float edge = pow(1f - saturate(abs(dot(n, Eye(p)))), 2f);
    color = color + Ramp(0.25f) * (edge * saturate(n.X * 1.5f + 0.3f)) + Ramp(0.5f) * (edge * saturate(-n.X * 1.5f + 0.3f));

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float beat = floor(t * 12f);
    float row = Noise3(float3(p.Y * 14f, beat * 3.7f, 2f), 64f);
    float hit = smoothstep(0.68f, 0.75f, row) * step(0.45f, Hash(float3(beat, 8f, 8f)));
    return float3(hit * 0.11f * (Hash(float3(beat, 1f, 6f)) - 0.4f) * 1.6f, 0f, 0f) * (P.Split * P.Intensity * 1.4f);
}

== shell GlitchRunnerRedChannel add front | Red channel | Canal rojo
palette: #3a0010 #ff1f5a #ff1f5a #ff6a8a #ffffff
controls: Intensity=0.8 Intensity|Intensidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float4 c = Ramp(0.4f);
    c.W = (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.6f) * 0.9f + 0.05f) * (0.7f + 0.3f * sin(p.Y * 260f)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float beat = floor(frac(P.Phase) * 12f);
    return float3(0.022f + 0.035f * Hash(float3(beat, 4f, 4f)), 0f, 0f) * P.Intensity;
}

== shell GlitchRunnerCyanChannel add front | Cyan channel | Canal cian
palette: #002a3a #17e8ff #17e8ff #8af4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float4 c = Ramp(0.4f);
    c.W = (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.6f) * 0.9f + 0.05f) * (0.7f + 0.3f * sin(p.Y * 260f)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float beat = floor(frac(P.Phase) * 12f);
    return float3(-0.022f - 0.035f * Hash(float3(beat, 7f, 4f)), 0f, 0f) * P.Intensity;
}
