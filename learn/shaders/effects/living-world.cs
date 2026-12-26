title: Living World | Mundo vivo
model: orrery
loop: 8

== surface LivingWorld | Planet | Planeta
palette: #041430 #0d5fa8 #3f9a4a #f2a634 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Clouds=0.6 Clouds|Nubes, Cities=0.6 City lights|Ciudades

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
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
    float3 q = (p - float3(0.005f, 0.15f, 0f)) / 0.326f;
    float globe = smoothstep(1.08f, 1.055f, length(q));
    float a = t * 6.2831853f;
    float3 s = float3(q.X * cos(a) + q.Z * sin(a), q.Y, q.Z * cos(a) - q.X * sin(a));
    float3 eye = Eye(p);
    float3 sun = normalize(float3(0.75f, 0.45f, 0.5f));

    float land = Fbm3(s * 2.4f + float3(12f, 7f, 3f), 64f);
    float detail = Noise3(s * 13f + float3(20f, 20f, 20f), 64f);
    float h = land + (detail - 0.5f) * 0.12f;
    float shore = smoothstep(0.5f, 0.512f, h);
    float day = smoothstep(-0.12f, 0.35f, dot(n, sun));
    float4 sea = Mix(Ramp(0.05f), Ramp(0.27f), smoothstep(0.34f, 0.51f, h));
    float glint = pow(saturate(dot(reflect(-sun, n), eye)), 26f) * (1f - shore);
    float4 ground = Mix(Ramp(0.5f) * 0.75f, Ramp(0.72f) * 0.62f, smoothstep(0.54f, 0.66f, h + abs(q.Y) * 0.05f));
    ground = Mix(ground, Ramp(1f), smoothstep(0.7f, 0.8f, abs(q.Y) + (detail - 0.5f) * 0.25f));
    float4 globe4 = Mix(sea, ground, shore) * (0.06f + day * 1.1f) + Ramp(1f) * (glint * 0.8f);

    float swirl = Noise3(s * 3f + float3(40f, 40f, 40f), 64f);
    float cloud = Fbm3(float3(s.X * 4f + swirl * 2.5f + 30f, s.Y * 6f + 30f, s.Z * 4f + swirl + 30f), 64f);
    float cover = smoothstep(0.52f, 0.72f, cloud + (P.Clouds - 0.6f) * 0.3f);
    globe4 = Mix(globe4, Ramp(1f) * (0.08f + day), cover * 0.9f);
    float city = step(0.8f, Hash(floor(s * 34f + float3(60f, 60f, 60f)))) * shore * smoothstep(0.45f, 0.6f, detail) * (1f - day) * (1f - cover);
    globe4 = globe4 + float4(1f, 0.72f, 0.32f, 1f) * (city * P.Cities * 1.6f);
    float air = pow(1f - saturate(dot(n, eye)), 2.4f);
    globe4 = globe4 + float4(0.3f, 0.65f, 1f, 1f) * (air * (0.25f + day) * 0.95f);

    float shine = RoomLight(reflect(-eye, Carve(n, uv, 1.8f)));
    float4 gold = Mix(Ramp(0.75f) * 0.85f, Ramp(0.88f), shine) * (0.2f + shine * 1.1f);

    float4 made = Mix(gold, globe4, globe);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float ring = smoothstep(0.33f, 0.36f, length(p - float3(0.005f, 0.15f, 0f))) * smoothstep(-0.25f, -0.15f, p.Y);
    return n * (ring * 0.003f * (1f + sin(t * 6.2831853f)) * P.Intensity);
}

== shell LivingWorldSatellites add all | Satellites | Satélites
palette: #1a5aa8 #6ab8ff #bfe4ff #ffe6b0 #ffffff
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
    return n * 0.1f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 2f, q.Z), 2f, 0.05f + P.Amount * 0.06f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.45f + s * 0.55f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
