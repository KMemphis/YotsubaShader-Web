title: Spectral Tiger | Tigre espectral
model: tiger-spectral
loop: 3

== surface SpectralTiger | Spirit body | Cuerpo espectral
palette: #020838 #0636c8 #0f8cff #45f0ff #ffffff
controls: Intensity=0.85 Intensity|Intensidad, Lightning=0.7 Lightning|Rayos, Eyes=0.8 Eyes|Ojos

float Bolt(float3 p, float t, float scale, float per, float shift)
{
    float3 q = float3(p.X * scale + shift, p.Z * scale + t * per, p.Y * scale);
    float warp = Noise3(float3(q.X * 2f, q.Y * 2f, q.Z * 2f), per * 2f) - 0.5f;
    float v = Noise3(float3(q.X + warp * 0.9f, q.Y, q.Z + warp * 0.9f), per);
    return abs(v - 0.5f);
}

float EyeDist(float3 p, float3 eye)
{
    float3 v = float3(0.63f, 0.31f, 0.71f);
    float3 q = p - eye;
    float along = dot(q, v);
    float side = length(q - v * along);
    return side + max(abs(along) - 0.07f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 skin = BaseColor(uv);
    float lum = dot(float3(skin.X, skin.Y, skin.Z), float3(0.3f, 0.59f, 0.11f));
    float stripe = 1f - smoothstep(0.22f, 0.48f, lum);
    float face = smoothstep(0.5f, 0.66f, p.Z) * smoothstep(0.1f, 0.22f, p.Y);
    float rim = Fresnel(p, n);

    float fur = smoothstep(0.15f, 0.85f, lum);
    float tone = fur * 0.56f + rim * 0.2f + (Light(n) - 0.6f) * 0.18f;
    float4 body = Ramp(saturate(tone));
    body = Mix(body, Ramp(0.05f), stripe * 0.75f);

    float surge = pow(0.5f + 0.5f * cos((p.Z * 0.75f + t * 2f) * 6.2831853f), 5f);
    body = Mix(body, Ramp(0.7f), surge * fur * 0.4f * (1f - face));

    float a = Bolt(p, t, 5f, 10f, 0f);
    float b = Bolt(p, t, 9f, 27f, 7.3f);
    float where = saturate(stripe + 0.18f + surge * 0.25f) * lerp(1f, 0.3f, face);
    float power = lerp(0.2f, 1.3f, P.Lightning) * (0.65f + surge * 0.7f);
    float halo = saturate(1f - a * 9f) + saturate(1f - b * 11f) * 0.6f;
    float core = saturate(1f - a * 28f) + saturate(1f - b * 34f) * 0.8f;
    float4 color = Mix(body, Ramp(0.75f), saturate(halo * where * power));
    color = Mix(color, Ramp(1f), saturate(core * where * power * 1.4f));

    color = Mix(color, Ramp(0.75f), saturate(stripe * surge * 0.65f * P.Lightning * (1f - face * 0.7f)));

    color = color + Ramp(0.75f) * (rim * rim * 0.75f);

    float4 portrait = Ramp(saturate((lum - 0.12f) * 1.05f));
    color = Mix(color, portrait, face * 0.55f);

    color = Mix(skin * Light(n), color, saturate(P.Intensity * 1.2f));

    float d = min(EyeDist(p, float3(0.064f, 0.357f, 0.798f)), EyeDist(p, float3(0.156f, 0.357f, 0.722f)));
    float flick = 0.85f + 0.15f * sin(t * 43.9823f);
    float glow = saturate(1f - d / 0.065f);
    float eye = 1f - smoothstep(0.017f, 0.028f, d);
    float force = saturate(P.Eyes * 1.3f) * saturate(P.Intensity * 2f);
    color = Mix(color, Ramp(0.75f), saturate(glow * glow * 1.3f * flick) * force);
    color = Mix(color, Ramp(1f), eye * force);
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float surge = pow(0.5f + 0.5f * cos((p.Z * 0.75f + t * 2f) * 6.2831853f), 5f);
    float body = 1f - smoothstep(0.3f, 0.6f, p.Z);
    return n * (surge * body * 0.014f * P.Intensity);
}
