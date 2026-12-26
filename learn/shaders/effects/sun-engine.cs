title: Sun Engine | Motor solar
model: orrery
loop: 4

== surface SunEngine | Captive star | Estrella cautiva
palette: #3a0a02 #e0480a #ffa01e #ffe38a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Boil=0.6 Boiling|Ebullición, Heat=0.6 Metal heat|Calor en el metal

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
    float3 q = p - float3(0.005f, 0.15f, 0f);
    float r = length(q);
    float globe = smoothstep(0.352f, 0.34f, r) * step(0.27f, r);
    float face = saturate(abs(dot(n, Eye(p))));

    float warp = Noise3(float3(q.X * 7f, q.Y * 7f - t * 3f, q.Z * 7f), 3f);
    float cells = Fbm3(float3(q.X * 17f + warp * 3f, q.Y * 17f - t * 6f, q.Z * 17f + warp * 2f), 6f);
    float loop1 = pow(1f - abs(Noise3(float3(q.X * 8f + 9f, q.Y * 8f + t * 4f, q.Z * 8f + warp * 2f), 4f) * 2f - 1f), 9f);
    float spots = smoothstep(0.34f, 0.24f, Noise3(q * 6f + float3(5f, 5f, 5f), 64f));
    float heat = 0.2f + cells * 0.62f * lerp(0.6f, 1.3f, P.Boil) - spots * 0.4f;
    float4 star = Ramp(heat) * (0.6f + cells * 0.45f) + Ramp(0.9f) * (loop1 * 0.75f) + Ramp(0.4f) * (pow(1f - face, 2f) * 1.1f);

    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float near = exp(-max(r - 0.33f, 0f) * 5.5f);
    float lit = saturate(-dot(n, normalize(q)) * 0.8f + 0.45f);
    float4 metal = Ramp(0.3f + shine * 0.38f) * (0.16f + shine * 0.95f);
    metal = metal + Ramp(0.35f + near * 0.45f) * (near * lit * P.Heat * 1.35f);
    float line = smoothstep(0.08f, 0.24f, Edge(uv, 0.0015f));
    float run = pow(0.5f + 0.5f * sin((r * 2.2f - t * 2f) * 6.2831853f), 5f);
    metal = metal + Ramp(0.55f) * (line * (0.12f + run) * P.Heat * 1.1f);

    float4 made = Mix(metal, star, globe) + Ramp(0.45f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.4f * (1f - globe));
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.005f, 0.15f, 0f);
    float r = length(q);
    float globe = smoothstep(0.352f, 0.344f, r) * step(0.27f, r);
    float boil = Noise3(float3(q.X * 11f, q.Y * 11f - t * 5f, q.Z * 11f), 5f);
    return n * (globe * boil * 0.022f * P.Boil * 1.4f * P.Intensity);
}

== shell SunEngineSolarFlares add back | Solar flares | Llamaradas
palette: #2a0602 #c8380a #ff9a24 #ffe08a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 8f, p.Y * 5.6f - t * 6f, p.Z * 8f), 6f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.8f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.2f + a * 0.42f);
    c.W = saturate(a * 0.9f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 6f, p.Z * 4f), 6f);
    return (n * (0.06f * (0.5f + w)) + float3(0f, 0.04f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell SunEngineSparks add all | Sparks | Chispas
palette: #5a1402 #f05a0c #ffa22c #ffe39a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Amount=0.5 Amount|Cantidad

float Embers(float3 q, float period, float amount)
{
    float3 c = floor(q);
    float3 f = q - c;
    float h = Hash(float3(c.X, Wrap(c.Y, period), c.Z));
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.28f + 0.44f * frac(k * 13.7f), 0.28f + 0.44f * frac(k * 31.3f), 0.28f + 0.44f * frac(k * 71.9f));
    float size = 0.1f + 0.17f * frac(k * 5.3f);
    float d = distance(f, o);
    return smoothstep(size, size * 0.25f, d) + 0.35f * smoothstep(size * 1.7f, 0f, d);
}

float3 Away(float3 p, float3 n)
{
    return n * 0.1f + float3(0f, 0.03f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 7f, q.Z), 7f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
