title: Void Empress | Emperatriz del vacío
model: dancer
loop: 4

== surface VoidEmpress | Void gown | Vestido de vacío
palette: #040109 #2b0b5c #8a1cff #ff62e0 #fff0ff
controls: Intensity=0.8 Intensity|Intensidad, Dissolve=0.55 Dissolve|Disolución, Edge=0.65 Edge|Filo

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
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float warm = saturate((tex.X - tex.Z) * 5f);
    float metal = smoothstep(0.25f, 0.6f, warm * 0.8f + smoothstep(0.35f, 0.6f, lum) * 0.6f);
    float warp = Fbm3(float3(p.X * 5f, p.Y * 5f - t * 3f, p.Z * 5f), 3f);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float edge = pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f);

    float4 gown = Ramp(0.03f + lum * 0.22f + warp * 0.08f) * (0.6f + 0.6f * Light(n)) + Ramp(0.32f) * (smoothstep(0.5f, 0.75f, warp) * 0.5f);
    gown = gown + Ramp(0.52f) * (edge * 0.95f * P.Edge);
    float4 glass = Ramp(0.05f) + Ramp(0.42f) * (shine * 0.35f) + Ramp(0.95f) * (pow(shine, 4f) * 0.75f);
    float line = smoothstep(0.1f, 0.3f, Edge(uv, 0.0013f));
    float run = pow(0.5f + 0.5f * sin((p.Y * 1.3f - t + warp * 0.4f) * 6.2831853f), 4f);
    float4 color = Mix(gown, glass, metal) + Ramp(0.66f) * (line * (0.14f + run) * P.Edge);

    float level = smoothstep(-0.15f, -0.75f, p.Y) * P.Dissolve * 0.75f;
    float eat = Fbm3(float3(p.X * 11f, p.Y * 9f - t * 4f, p.Z * 11f), 4f);
    float hole = smoothstep(level + 0.01f, level - 0.01f, eat - 0.12f);
    float lip = exp(-abs(eat - 0.12f - level) * 40f) * smoothstep(0.02f, 0.12f, level);
    color = Mix(color, Ramp(0.02f) + Ramp(0.3f) * (warp * 0.3f), hole) + Ramp(0.58f) * (lip * 1.1f) + Ramp(0.95f) * (pow(lip, 6f) * 0.7f);

    float3 q = p - float3(0.13f, 0.12f, 0.2f);
    float r = length(q);
    float corona = exp(-abs(r - 0.085f) * 55f) * (0.7f + 0.3f * sin(atan2(q.Y, q.X) * 5f + t * 6.2831853f));
    color = Mix(color, Ramp(0f), smoothstep(0.08f, 0.07f, r) * 0.85f) + Ramp(0.8f) * (corona * 1.2f);
    float skin = Skin(tex) * smoothstep(0.5f, 0.6f, p.Y);
    float4 face = tex * float4(1.16f, 1f, 0.94f, 1f) * (Light(n) * 1.45f) + Ramp(0.55f) * (edge * 0.35f);

    float4 made = Mix(color, face, skin);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float hem = smoothstep(0.1f, -0.5f, p.Y) * smoothstep(-0.95f, -0.6f, p.Y);
    float w = Noise3(float3(p.X * 5f, p.Y * 5f - t * 3f, p.Z * 5f), 3f) - 0.4f;
    return (n * (w * 0.05f) + float3(sin((t + p.Y) * 6.2831853f) * 0.014f, 0f, 0f)) * (hem * P.Intensity);
}

== shell VoidEmpressDarkFlame add all | Dark flame | Llama oscura
palette: #08021a #3c0f96 #9a2cff #ff7ae8 #fff0ff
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
    float a = smoothstep(0.46f, 0.72f, f) * smoothstep(0.2f, -0.5f, p.Y) * side;
    float4 c = Ramp(0.2f + a * 0.42f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 5f, p.Z * 5f), 5f);
    return n * 0.03f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.2f * w * w, 0f) * (0.4f + P.Height);
}
