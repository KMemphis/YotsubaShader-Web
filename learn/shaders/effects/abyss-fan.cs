title: Abyss Fan | Abanico del abismo
model: fan
loop: 4

== surface AbyssFan | Vortex | Vórtice
palette: #05010d #35107a #a01eff #ff5fd2 #fff0ff
controls: Intensity=0.8 Intensity|Intensidad, Vortex=0.65 Vortex|Vórtice, Runes=0.65 Runes|Runas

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float2 d = float2(p.X, p.Y + 0.62f);
    float reach = length(d) / 1.42f;
    float angle = atan2(d.X, d.Y);

    float warp = Fbm3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    float arm = 0.5f + 0.5f * sin((angle * 0.9f + reach * 2.2f + warp * 0.75f - t * 2f) * 6.2831853f);
    float thread = pow(arm, 9f);
    float haze = pow(arm, 2f);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float line = smoothstep(0.07f, 0.24f, Edge(uv, 0.0015f));
    float4 glass = Ramp(0.03f) + Ramp(0.3f) * (haze * 0.75f * P.Vortex) + Ramp(0.55f) * (pow(shine, 2.6f) * 0.45f);
    glass = glass + Ramp(0.62f) * (thread * P.Vortex * 0.95f) + Ramp(0.95f) * (pow(arm, 40f) * P.Vortex * 0.9f);
    float runes = line * P.Runes * (0.14f + 1.3f * smoothstep(0.35f, 1f, arm));
    glass = glass + Ramp(0.7f) * runes;
    float edge = smoothstep(0.7f, 1f, reach + (warp - 0.5f) * 0.3f);
    glass = glass + Ramp(0.5f + edge * 0.3f) * (edge * edge * 0.95f);

    float4 made = glass + Ramp(0.55f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.4f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float reach = saturate(length(float2(p.X, p.Y + 0.62f)) / 1.42f);
    return float3(0f, 0f, sin((reach * 1.5f - t) * 6.2831853f) * 0.02f * reach * reach * P.Intensity);
}

== shell AbyssFanDarkfire add all | Darkfire | Fuego oscuro
palette: #0c0220 #4a12b0 #b02cff #ff7ae0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 5.4f, p.Y * 4.5f - t * 7f, p.Z * 5.4f), 7f);
    float f = Fbm3(float3(p.X * 9f + warp * 1.3f, p.Y * 5.4f - t * 7f, p.Z * 9f + warp), 7f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.5f, 0.76f, f) * smoothstep(-0.1f, 0.45f, p.Y) * side;
    float4 c = Ramp(0.2f + a * 0.45f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 7f, p.Z * 5f), 7f);
    return n * 0.015f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.26f * w * w, 0f) * (0.4f + P.Height);
}
