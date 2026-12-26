title: Umbral Wolf | Lobo umbrío
model: wolf
loop: 4

== surface UmbralWolf | Living shadow | Sombra viva
palette: #030206 #1c0d3a #7a28e0 #e08aff #fff4ff
controls: Intensity=0.8 Intensity|Intensidad, Bones=0.65 Bones|Huesos, Shadow=0.6 Shadow|Sombra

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
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float blue = smoothstep(0.1f, 0.22f, tex.Z - tex.X);
    float bone = smoothstep(0.35f, 0.6f, lum) * (1f - blue);
    float flow = Fbm3(float3(p.X * 6f, p.Y * 5f - t * 4f, p.Z * 6f), 4f);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));

    float4 dark = Ramp(0.02f + smoothstep(0.45f, 0.75f, flow) * 0.2f * P.Shadow) + Ramp(0.4f) * (pow(shine, 3f) * 0.32f);
    float crack = smoothstep(0.08f, 0.24f, Edge(uv, 0.0014f));
    float beat = 0.6f + 0.4f * sin((p.Y * 1.2f - t * 2f) * 6.2831853f);
    float4 relic = Ramp(0.3f + lum * 0.45f) * (0.25f + 0.55f * Light(n)) + Ramp(0.62f) * (crack * beat * 0.8f + 0.12f);
    float4 color = Mix(dark, relic, bone * P.Bones * 1.5f);
    float4 core = Ramp(0.45f + flow * 0.5f) * (0.65f + beat * 0.6f);
    color = Mix(color, core, blue);
    float eye = blue * smoothstep(0.32f, 0.38f, p.Y) * smoothstep(0.45f, 0.55f, p.Z);
    color = color + Ramp(1f) * (eye * 0.9f);
    float rim = pow(1f - saturate(abs(dot(n, Eye(p)))), 2f);
    color = color + Ramp(0.48f) * (rim * (0.35f + flow) * 1.05f) + Ramp(0.85f) * (pow(rim, 3f) * 0.55f);

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 6f, p.Y * 5f - t * 4f, p.Z * 6f), 4f);
    float calm = smoothstep(0.75f, 0.45f, p.Z);
    return (n * ((w - 0.45f) * 0.05f) + float3(0f, w * w * 0.03f, 0f)) * (P.Shadow * calm * P.Intensity);
}

== shell UmbralWolfBlackSmoke normal all | Black smoke | Humo negro
palette: #040208 #120824 #2a1258 #5a22a8 #a860f0
controls: Intensity=0.8 Intensity|Intensidad, Density=0.6 Density|Densidad

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 3f, p.Y * 3f - t * 5f, p.Z * 3f), 5f);
    float f = Fbm3(float3(p.X * 6f + warp * 1.6f, p.Y * 4.8f - t * 5f, p.Z * 6f + warp), 5f);
    float facing = abs(dot(n, Eye(p)));
    float a = smoothstep(0.45f, 0.75f, f) * smoothstep(0f, 0.55f, facing) * smoothstep(-1f, -0.9f, p.Y);
    float4 c = Ramp(0.05f + f * 0.5f);
    c.W = saturate(a * 0.75f * (0.4f + P.Density)) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 3.5f, p.Y * 3.5f - t * 5f, p.Z * 3.5f), 5f);
    return n * (0.045f * (0.4f + w)) + float3(0f, 0.14f * w * w, 0f);
}

== shell UmbralWolfGhostfire add back | Ghostfire | Fuego fantasma
palette: #0c0328 #3c10a0 #9432ff #e29aff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 5f, p.Z * 6f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.7f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.12f + a * 0.4f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.09f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
