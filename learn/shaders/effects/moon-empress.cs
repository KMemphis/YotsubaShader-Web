title: Moon Empress | Emperatriz lunar
model: dancer
loop: 6

== surface MoonEmpress | Silk and silver | Seda y plata
palette: #060824 #1f2c78 #7690dc #d6dcf4 #fff6dc
controls: Intensity=0.8 Intensity|Intensidad, Stars=0.6 Stars|Estrellas, Moon=0.6 Moonlight|Luz de luna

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

float Stars(float3 p, float freq, float amount)
{
    float3 d = Eye(p) * freq + p * (freq * 0.22f);
    float3 c = floor(d);
    float h = Hash(c);
    if (h > amount) return 0f;
    float k = h / amount;
    float3 o = float3(0.3f + 0.4f * frac(k * 13.7f), 0.3f + 0.4f * frac(k * 31.3f), 0.3f + 0.4f * frac(k * 71.9f));
    float s = 0.06f + 0.16f * frac(k * 5.3f) * frac(k * 5.3f);
    float dist = distance(d - c, o);
    return smoothstep(s, s * 0.2f, dist) * (0.55f + 0.45f * sin((P.Phase * floor(1f + 3f * frac(k * 9.1f)) + k * 7f) * 6.2831853f));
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

    float veil = Fbm3(float3(p.X * 3f, p.Y * 2.4f - t * 2f, p.Z * 3f), 2f);
    float folds = Light(n) * (0.45f + lum * 1.3f);
    float4 silk = Ramp(0.02f + veil * 0.26f) * folds + Ramp(0.4f) * (smoothstep(0.52f, 0.8f, veil) * 0.35f);
    silk = silk + Ramp(0.92f) * (Stars(p, 34f, 0.05f + P.Stars * 0.16f) * 1.2f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 3f) * 0.55f);

    float3 c = Carve(n, uv, 1.8f);
    float shine = RoomLight(reflect(-Eye(p), c));
    float4 silver = Ramp(0.42f + shine * 0.42f) * (0.22f + shine * 0.95f);

    float line = smoothstep(0.1f, 0.3f, Edge(uv, 0.0013f));
    float flow = pow(0.5f + 0.5f * sin((p.Y * 1.1f + t) * 6.2831853f), 5f);
    float4 color = Mix(silk, silver, metal) + Ramp(0.86f) * (line * (0.18f + flow * 0.95f) * P.Moon * 0.95f);
    float skin = Skin(tex) * smoothstep(0.5f, 0.6f, p.Y);
    float4 face = tex * float4(1.16f, 1f, 0.94f, 1f) * (Light(n) * 1.5f) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.5f) * 0.35f);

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
    float sway = sin((t + p.Y * 0.8f) * 6.2831853f) * 0.016f + sin((t * 2f + p.X * 1.6f) * 6.2831853f) * 0.006f;
    return float3(sway, 0f, sway * 0.6f) * (hem * P.Intensity);
}

== shell MoonEmpressLunarHalo add back | Lunar halo | Halo de luna
palette: #0a1240 #2b46b0 #7fa2ff #d5e2ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 4f, p.Y * 2.8f - t * 3f, p.Z * 4f), 3f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.35f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 3f, p.Z * 4f), 3f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, 0.02f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
