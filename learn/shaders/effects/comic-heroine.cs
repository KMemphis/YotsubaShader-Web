title: Comic Heroine | Heroína de cómic
model: runner
loop: 2

== surface ComicHeroine | Ink and halftone | Tinta y tramas
palette: #14122a #3a2bd0 #ff3a7a #ffd21f #fffdf4
controls: Intensity=0.8 Intensity|Intensidad, Dots=0.6 Halftone|Trama, Ink=0.6 Ink|Tinta

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float Edge(float2 uv, float w)
{
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    return sqrt(a * a + b * b);
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float Gloss(float3 p, float3 n, float power)
{
    float3 r = reflect(-Eye(p), n);
    return pow(saturate(dot(r, normalize(float3(0.5f, 0.75f, 0.6f)))), power);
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

float Skin(float4 c)
{
    float warm = smoothstep(0.015f, 0.07f, c.X - c.Z) * smoothstep(-0.005f, 0.03f, c.X - c.Y);
    float light = smoothstep(0.32f, 0.5f, c.X) * smoothstep(0.62f, 0.45f, (c.X - c.Z) / max(c.X, 0.01f));
    return warm * light;
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float beat = floor(t * 8f);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float skin = Skin(tex);
    float l = dot(n, normalize(float3(0.5f, 0.75f, 0.55f)));

    float blue = smoothstep(0.02f, 0.12f, tex.Z - tex.X);
    float4 flat = Mix(Ramp(0.03f), Ramp(0.98f), step(0.3f, lum));
    flat = Mix(flat, Ramp(0.5f), step(0.09f, lum) * step(lum, 0.3f) * (1f - blue));
    flat = Mix(flat, Ramp(0.28f), blue * step(0.1f, lum));
    flat = Mix(flat, float4(1f, 0.76f, 0.6f, 1f) * (0.75f + lum * 0.4f), skin);

    float2 g = Planar(p, n);
    float2 q = float2(g.X * 0.7071f + g.Y * 0.7071f, g.Y * 0.7071f - g.X * 0.7071f) * 46f;
    float dot1 = length(float2(frac(q.X) - 0.5f, frac(q.Y) - 0.5f));
    float shade = smoothstep(0.35f, -0.35f, l);
    float half1 = smoothstep(0.03f, -0.03f, dot1 - shade * 0.75f * P.Dots * 1.4f) * step(0.02f, shade);
    float hard = step(l, -0.3f);
    float4 dark = Mix(Ramp(0.14f), Mix(flat, Ramp(0.25f), 0.6f), 0.45f + skin * 0.4f);
    float4 color = Mix(flat, dark, saturate(half1 * 0.75f + hard * 0.35f));

    float shake = Noise3(float3(p.X * 20f, p.Y * 20f, p.Z * 20f + beat * 3f), 64f) - 0.5f;
    float hatch = step(0.72f, frac((g.X + g.Y) * 34f + shake * 0.5f)) * step(l, -0.75f);
    float line = smoothstep(0.42f, 0.52f, Edge(uv + float2(shake * 0.002f, 0f), 0.0014f));
    color = Mix(color, Ramp(0f), saturate(line + hatch) * P.Ink * 1.5f * (1f - skin * 0.35f));
    float shine = step(0.9f, Gloss(p, n, 5f));
    color = Mix(color, Ramp(1f), shine * 0.85f);
    float rim = step(0.52f, pow(1f - saturate(abs(dot(n, Eye(p)))), 1.6f)) * step(0.1f, n.X);
    color = Mix(color, Ramp(0.76f), rim);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float beat = floor(frac(P.Phase) * 8f);
    return n * ((Noise3(float3(p.X * 9f, p.Y * 9f, p.Z * 9f + beat * 3f), 64f) - 0.5f) * 0.007f * P.Intensity);
}

== shell ComicHeroineInkOutline normal back | Ink outline | Contorno de tinta
palette: #0a0818 #14122a #3a2bd0 #ff3a7a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Width=0.5 Width|Grosor

float4 Surface(float3 p, float3 n, float2 uv)
{
    float4 c = Ramp(0f);
    c.W = saturate(P.Intensity * 1.6f);
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 7f, p.Y * 7f - t * 4f, p.Z * 7f), 4f);
    return n * ((0.018f + 0.012f * w) * (0.4f + 1.2f * P.Width));
}

== shell ComicHeroinePopGlow add back | Pop glow | Resplandor pop
palette: #3a0830 #c01a6a #ff3a7a #ffd21f #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 3f, p.Y * 2.1f - t * 2f, p.Z * 3f), 2f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.45f + a * 0.35f);
    c.W = saturate(a * 0.9f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 2f, p.Z * 4f), 2f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, 0f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
