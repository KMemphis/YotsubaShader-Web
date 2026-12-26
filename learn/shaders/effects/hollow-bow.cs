title: Hollow Bow | Arco hueco
model: bow
loop: 4

== surface HollowBow | Bone and void | Hueso y vacío
palette: #0a0312 #4b1a8f #a64bff #e9dcef #fff4e4
controls: Intensity=0.8 Intensity|Intensidad, Decay=0.6 Void|Vacío, Glow=0.65 Glow|Brillo

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float3 Carve(float3 n, float2 uv, float amount)
{
    float w = 0.0012f;
    float a = Lum(uv + float2(w, 0f)) - Lum(uv - float2(w, 0f));
    float b = Lum(uv + float2(0f, w)) - Lum(uv - float2(0f, w));
    float3 side = normalize(cross(n, float3(0.13f, 0.98f, 0.17f)));
    float3 up = cross(side, n);
    return normalize(n - side * (a * amount) + up * (b * amount));
}

float RoomLight(float3 r)
{
    float sky = 0.10f + 0.28f * smoothstep(-0.3f, 0.9f, r.Y);
    float key = smoothstep(0.62f, 0.86f, dot(r, normalize(float3(0.55f, 0.65f, 0.62f))));
    float strip = smoothstep(0.17f, 0.05f, abs(r.X + 0.62f)) * smoothstep(-0.5f, 0.1f, r.Y);
    float low = smoothstep(0.12f, 0.02f, abs(r.Y + 0.32f)) * 0.28f;
    return sky + key * 0.95f + strip * 0.6f + low;
}

float Deep(float3 p, float3 n, float freq, float period, float t)
{
    float3 into = normalize(-Eye(p) - n * 0.7f);
    float sum = 0f;
    for (int i = 0; i < 6; i++)
    {
        float3 q = (p + into * (i * 0.035f)) * freq;
        float m = Noise3(float3(q.X, q.Y - t * period, q.Z), period);
        float k = Noise3(float3(q.X * 2.3f + m, q.Y * 2.3f - t * period * 2f, q.Z * 2.3f), period * 2f);
        sum += smoothstep(0.42f, 0.85f, m * 0.6f + k * 0.4f) * (1f - i * 0.13f);
    }
    return saturate(sum * 0.38f);
}

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));
    float4 bone = Ramp(0.78f + lum * 0.3f) * (0.18f + lum * 1.25f + shine * 0.35f);

    float eat = Fbm3(float3(p.X * 8f, p.Y * 5f - t * 2f, p.Z * 8f), 2f);
    float level = lerp(0.32f, 0.66f, P.Decay) + 0.03f * sin((t + p.Y) * 6.2831853f);
    float hole = smoothstep(level + 0.015f, level - 0.015f, eat);
    float rim = exp(-abs(eat - level) * 38f);
    float hot = smoothstep(0.025f, 0f, abs(eat - level));
    float deep = Deep(p, n, 7f, 4f, t);
    float4 void4 = Ramp(0f) + Ramp(0.3f) * (deep * 0.8f) + Ramp(0.6f) * (pow(deep, 3f) * 0.7f);
    float4 color = Mix(bone, void4, hole) + Ramp(0.5f) * (rim * P.Glow * 1.1f) + Ramp(0.85f) * (hot * P.Glow * 0.9f);
    color = color + Ramp(0.42f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2f) * 0.75f);
    float cord = smoothstep(0.032f, 0.022f, abs(p.X - 0.143f - p.Y * 0.1f)) * smoothstep(0.86f, 0.8f, abs(p.Y));
    float bead = pow(0.5f + 0.5f * sin((abs(p.Y) * 3f + t * 2f) * 6.2831853f), 4f);
    color = Mix(color, Ramp(0.4f + 0.4f * bead) * 1.15f, cord);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float eat = Fbm3(float3(p.X * 8f, p.Y * 5f - t * 2f, p.Z * 8f), 2f);
    return n * ((eat - 0.5f) * 0.05f * P.Decay * P.Intensity);
}

== shell HollowBowWisps add all | Wisps | Fuego fatuo
palette: #0c0220 #45129c #9a35ff #dba0ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 4.8f, p.Y * 4f - t * 5f, p.Z * 4.8f), 5f);
    float f = Fbm3(float3(p.X * 8f + warp * 1.3f, p.Y * 4.8f - t * 5f, p.Z * 8f + warp), 5f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.45f, 0.71f, f) * smoothstep(-1f, -0.9f, p.Y) * side;
    float4 c = Ramp(0.18f + a * 0.45f);
    c.W = saturate(a * 0.95f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 5f, p.Z * 5f), 5f);
    return n * 0.025f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.2f * w * w, 0f) * (0.4f + P.Height);
}
