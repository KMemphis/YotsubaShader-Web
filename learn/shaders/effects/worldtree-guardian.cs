title: Worldtree Guardian | Guardián del Árbol Mundo
model: treant
loop: 5

== surface WorldtreeGuardian | Bark and sap | Corteza y savia
palette: #14160e #56603a #7ae04a #ffc83e #fffbe0
controls: Intensity=0.8 Intensity|Intensidad, Sap=0.65 Sap|Savia, Runes=0.6 Runes|Runas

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

float2 Planar(float3 p, float3 n)
{
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    if (ay > ax && ay > az) return float2(p.X, p.Z);
    if (ax > az) return float2(p.Z, p.Y);
    return float2(p.X, p.Y);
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
    float red = smoothstep(0.12f, 0.24f, tex.X - tex.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float4 bark = Mix(Ramp(0.05f), Ramp(0.27f) + float4(0.18f, 0.18f, 0.16f, 0f), lum * 1.5f) * (0.35f + 0.9f * Light(n)) + float4(0.9f, 1f, 0.85f, 1f) * (pow(shine, 3f) * 0.14f);

    float bend = Noise3(p * 6f, 64f);
    float path = abs(Noise3(float3(p.X * 11f + bend * 2f, p.Y * 3f, p.Z * 11f), 64f) - 0.5f);
    float rise = pow(0.5f + 0.5f * sin((p.Y * 1.1f - t + bend * 0.4f) * 6.2831853f), 3f);
    float sap = exp(-path * 40f);
    bark = bark + Ramp(0.74f) * (sap * (0.22f + rise * 1.2f) * P.Sap * 1.3f) + Ramp(0.95f) * (smoothstep(0.03f, 0.005f, path) * rise * P.Sap);
    float moss = smoothstep(0.5f, 0.7f, Fbm3(p * 8f, 64f) + n.Y * 0.2f);
    bark = Mix(bark, Ramp(0.46f) * (0.25f + 0.6f * Light(n)), moss * 0.6f);

    float2 g = Planar(p, n) * 13f;
    float2 f = float2(frac(g.X) - 0.5f, frac(g.Y) - 0.5f);
    float h = Hash(float3(floor(g.X) + 40f, floor(g.Y) + 40f, 2f));
    float stem = smoothstep(0.07f, 0.03f, abs(f.X)) * step(abs(f.Y), 0.36f);
    float branch = smoothstep(0.07f, 0.03f, abs(f.Y - abs(f.X) * lerp(-1f, 1f, step(0.5f, frac(h * 7f))) - 0.1f)) * step(abs(f.X), 0.26f);
    float turn = pow(0.5f + 0.5f * sin((t + h * 5f) * 6.2831853f), 5f);
    bark = bark + Ramp(0.62f) * (saturate(stem + branch) * step(0.72f, h) * turn * P.Runes * 1.6f);
    float4 amber = Ramp(0.66f + 0.25f * bend) * (0.35f + 0.6f * Light(n) + 0.35f * rise + shine * 0.3f);
    float4 color = Mix(bark, amber, red);

    float4 made = color + Ramp(0.52f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.3f) * 0.7f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float arm = smoothstep(0.25f, 0.6f, abs(p.X)) * smoothstep(-0.4f, 0f, p.Y);
    return (float3(0f, sin((t + p.X) * 6.2831853f) * 0.018f * arm, 0f) + n * (0.004f * sin((p.Y * 1.1f - t) * 6.2831853f))) * P.Intensity;
}

== shell WorldtreeGuardianFireflies add all | Fireflies | Luciérnagas
palette: #2a7a1a #8fe04a #ffd84a #fff2a8 #ffffff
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
    return n * 0.13f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 12f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.7f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.13f);
    float spark = 1f - 0.6f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.3f + s * 0.6f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}

== shell WorldtreeGuardianBlessing add back | Blessing | Bendición
palette: #14300a #4a9a1e #d0d83a #ffe89a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 5f, p.Y * 3.5f - t * 4f, p.Z * 5f), 4f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.15f + a * 0.4f);
    c.W = saturate(a * 0.7f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.05f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
