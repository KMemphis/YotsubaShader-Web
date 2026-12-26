title: Rift Shade | Sombra de la grieta
model: beast
loop: 3

== surface RiftShade | Torn body | Cuerpo dimensional
palette: #020308 #10233f #5f9fd0 #d4efff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Tear=0.6 Tearing|Desgarro, Burn=0.65 White fire|Fuego blanco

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float lum = Lum(uv);
    float beat = floor(t * 12f);
    float slice = Hash(float3(floor(p.Y * 22f + 60f), beat, 4f));
    float skip = step(0.9f, slice) * P.Tear;
    float3 q = float3(p.X + skip * 0.25f, p.Y, p.Z);

    float warp = Noise3(float3(q.X * 4f, q.Y * 4f - t * 3f, q.Z * 4f), 3f);
    float fire = Fbm3(float3(q.X * 8f + warp * 2.4f, q.Y * 6f - t * 6f, q.Z * 8f), 6f);
    float heart = smoothstep(0.85f, 0.05f, length(p - float3(0.3f, 0.15f, 0.2f)));
    float burn = smoothstep(0.56f, 0.86f, fire + heart * 0.2f * P.Burn);
    float ember = exp(-abs(fire + heart * 0.2f * P.Burn - 0.56f) * 26f);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float4 dark = Ramp(0.01f + lum * 0.22f) * (0.5f + shine) + Ramp(0.35f) * (pow(shine, 3f) * 0.4f);
    float4 color = Mix(dark, Ramp(0.42f + burn * 0.56f), burn) + Ramp(0.42f) * (ember * 0.65f);
    float edge = pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f);
    float flick = 0.45f + 0.55f * step(0.35f, Hash(float3(floor(p.Y * 40f + 80f), beat, 9f)));
    color = color + Ramp(0.62f) * (edge * flick * 1.2f) + Ramp(0.5f) * (skip * 0.35f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float shake = Noise3(float3(p.X * 6f, p.Y * 6f - t * 6f, p.Z * 6f), 6f) - 0.5f;
    return (n * (shake * 0.03f) + float3(sin((p.Y * 3f - t * 2f) * 6.2831853f) * 0.012f, 0f, 0f)) * (P.Tear * P.Intensity * 1.3f);
}

== shell RiftShadeBoil add all | Boil | Ebullición
palette: #020814 #133a66 #6fb8e8 #d8f2ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 4.2f, p.Y * 3.5f - t * 6f, p.Z * 4.2f), 6f);
    float f = Fbm3(float3(p.X * 7f + warp * 1.3f, p.Y * 4.2f - t * 6f, p.Z * 7f + warp), 6f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.5f, 0.76f, f) * smoothstep(-0.3f, 0.25f, p.Y) * side;
    float4 c = Ramp(0.2f + a * 0.5f);
    c.W = saturate(a * 0.65f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 6f, p.Z * 5f), 6f);
    return n * 0.03f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.24f * w * w, 0f) * (0.4f + P.Height);
}
