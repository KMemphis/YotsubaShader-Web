title: Winter Warlock | Hechicero del invierno
model: santa
loop: 4

== surface WinterWarlock | Arcane velvet | Terciopelo arcano
palette: #0a0c30 #3a2ab8 #9a5cff #78e4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Magic=0.65 Magic|Magia, Stars=0.6 Stars|Estrellas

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
    float red = smoothstep(0.2f, 0.36f, tex.X - max(tex.Y, tex.Z)) * smoothstep(0.55f, 0.4f, tex.Y);
    float white = smoothstep(0.52f, 0.72f, lum) * smoothstep(0.35f, 0.2f, tex.X - tex.Z);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.6f)));
    float rim = pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f);
    float veil = Fbm3(float3(p.X * 3f, p.Y * 3f - t * 2f, p.Z * 3f), 2f);

    float4 velvet = Ramp(0.05f + lum * 0.4f + veil * 0.12f) * (0.4f + 0.85f * Light(n)) + Ramp(0.4f) * (rim * 0.6f);
    velvet = velvet + Ramp(0.95f) * (Stars(p, 30f, P.Stars * 0.24f) * 1.2f);
    float4 ice = Mix(Ramp(0.62f), Ramp(1f), smoothstep(0.2f, 0.8f, Light(n) * lum * 1.4f)) * (0.55f + 0.5f * Light(n));
    float4 silver = Mix(Ramp(0.3f), Ramp(0.95f), 0.2f + shine * 0.7f) * (0.2f + shine);
    float4 color = Mix(Mix(silver, ice, white), velvet, red);
    float skin = Skin(tex) * smoothstep(0.45f, 0.55f, p.Y) * (1f - white) * (1f - red);
    color = Mix(color, tex * float4(0.92f, 0.94f, 1.1f, 1f) * (Light(n) * 1.35f), skin);

    float r = length(float2(p.X, p.Z));
    float a = atan2(p.Z, p.X) * 0.1591549f;
    float low = smoothstep(-0.35f, -0.62f, p.Y);
    float ringA = exp(-abs(r - 0.42f) * 80f) + exp(-abs(r - 0.52f) * 80f);
    float glyph = step(0.45f, Hash(float3(floor(frac(a + t) * 40f), 3f, 5f))) * smoothstep(0.03f, 0.02f, abs(r - 0.47f));
    color = color + Ramp(0.58f) * ((ringA + glyph * 0.8f) * low * P.Magic * 1.6f);

    float3 q = p - float3(0.4f, 0.54f, 0.4f);
    float muzzle = exp(-length(q) * 9f);
    float swirl = Noise3(float3(p.X * 14f, p.Y * 14f - t * 6f, p.Z * 14f), 6f);
    color = color + Ramp(0.5f + swirl * 0.3f) * (muzzle * (0.6f + swirl) * P.Magic * 1.6f);

    float4 made = color + Ramp(0.6f) * (rim * 0.4f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return n * (0.003f * sin((t * 2f + p.Y) * 6.2831853f) * P.Intensity);
}

== shell WinterWarlockArcaneAura add back | Arcane aura | Aura arcana
palette: #0c0a40 #3a22b8 #8a4cff #a8e4ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 4f, p.Z * 6f), 4f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 1.8f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.4f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.05f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell WinterWarlockMagicSnow add all | Magic snow | Nieve mágica
palette: #4a3ad0 #9a7aff #a8e4ff #e8f8ff #ffffff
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
    return n * 0.12f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 14f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.6f, q.Y + t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.4f + s * 0.55f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
