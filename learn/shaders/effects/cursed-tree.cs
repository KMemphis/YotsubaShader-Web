title: Cursed Tree | Árbol maldito
model: treant
loop: 3

== surface CursedTree | Toxic curse | Maldición tóxica
palette: #06220a #146b0c #36d90f #9dff1f #efffb8
controls: Intensity=0.8 Intensity|Intensidad, Cracks=0.55 Cracks|Grietas

float Beat(float t)
{
    float a = 0.5f + 0.5f * cos(t * 12.5663706f);
    return a * a;
}

float Climb(float3 p, float t)
{
    float a = 0.5f + 0.5f * cos((p.Y * 1.3f - t + Noise3(p * 2.5f, 64f) * 0.25f) * 6.2831853f);
    return a * a * a;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = dot(float3(tex.X, tex.Y, tex.Z), float3(0.299f, 0.587f, 0.114f));
    float beat = Beat(t);
    float climb = Climb(p, t);
    float power = saturate(P.Intensity * 1.25f);

    float red = (tex.X - tex.Y) / max(tex.X, 0.06f);
    float place = smoothstep(-0.35f, -0.15f, p.Y) * (1f - smoothstep(0.42f, 0.6f, p.Y));
    place = place * smoothstep(-0.1f, 0.15f, p.Z) * (1f - smoothstep(0.3f, 0.5f, abs(p.X)));
    float maw = smoothstep(0.36f, 0.56f, red) * place;

    float3 warp = float3(Noise3(p * 7f, 64f), Noise3(p * 7f + float3(5.2f, 1.3f, 2.8f), 64f), Noise3(p * 7f + float3(1.7f, 8.1f, 4.4f), 64f)) - float3(0.5f, 0.5f, 0.5f);
    float3 q = p + warp * 0.13f;
    float mainField = abs(Noise3(float3(q.X * 5.5f, q.Y * 2.4f, q.Z * 5.5f), 64f) - 0.5f);
    float fineField = abs(Noise3(float3(q.X * 12f + 3.1f, q.Y * 7f, q.Z * 12f), 64f) - 0.5f);
    float width = lerp(0.015f, 0.055f, P.Cracks) * (0.8f + 0.5f * climb);
    float core = 1f - smoothstep(width * 0.35f, width, mainField);
    float halo = 1f - saturate(mainField / (width * 3.5f));
    float fine = (1f - smoothstep(width * 0.2f, width * 0.7f, fineField)) * saturate(halo * 1.5f + climb * 0.7f);

    float groove = (1f - smoothstep(0.07f, 0.2f, lum)) * climb * 0.55f;

    float bark = 1f - maw;
    float energy = 0.45f + 0.75f * climb + 0.25f * beat;
    float vein = saturate((core + fine * 0.6f + groove) * energy) * bark * power;
    float spill = halo * halo * (0.2f + 0.55f * climb) * bark * power;

    float4 color = tex * (Light(n) * (1f - 0.28f * power));
    color = Mix(color, Ramp(0.25f) * (0.5f + lum * 1.6f), saturate(spill));
    color = Mix(color, Ramp(saturate(0.45f + core * 0.25f + climb * 0.35f)), saturate(vein * 1.35f));

    float swirl = Fbm3(float3(p.X * 6f, p.Y * 6f - t * 6f, p.Z * 6f), 6f);
    float heat = saturate(0.15f + lum * 1.3f + (swirl - 0.5f) * 1.6f + beat * 0.4f);
    float4 glow = Ramp(heat) * (0.75f + 0.45f * beat);
    color = Mix(color, glow, maw * power);

    float3 d = float3(p.X, (p.Y - 0.1f) * 0.8f, p.Z - 0.3f);
    float near = saturate(1f - length(d) / 0.55f);
    color = color + Ramp(0.6f) * (near * near * (0.2f + 0.6f * beat) * bark * power * (0.3f + lum));
    color = color + Ramp(0.5f) * (Fresnel(p, n) * (0.08f + 0.18f * climb) * power);
    color.W = 1f;
    return color;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 dir = normalize(p + float3(0f, 0.001f, 0f));
    float climb = Climb(p, t);
    float3 d = float3(p.X, p.Y - 0.1f, p.Z - 0.3f);
    float near = saturate(1f - length(d) / 0.6f);
    float swell = climb * 0.022f + near * Beat(t) * 0.03f;
    float shiver = (Noise3(float3(p.X * 6f, p.Y * 6f - t * 12f, p.Z * 6f), 12f) - 0.5f) * 0.012f;
    return dir * ((swell + shiver * climb) * P.Intensity);
}
