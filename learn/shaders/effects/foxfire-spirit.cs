title: Foxfire Spirit | Espíritu Foxfire
model: fox
loop: 4

== surface FoxfireSpirit | Spirit fur | Pelaje espiritual
palette: #0a1a5a #1f7aff #6fe0ff #e8f8ff #ff4a5a
controls: Intensity=0.8 Intensity|Intensidad, Marks=0.65 Markings|Marcas, Fire=0.6 Blue fire|Fuego azul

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
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float red = smoothstep(0.15f, 0.3f, tex.X - max(tex.Y, tex.Z));
    float green = smoothstep(0.03f, 0.1f, tex.Y - tex.X);
    float snow = smoothstep(-0.5f, -0.56f, p.Y);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.5f)));

    float4 fur = Mix(Ramp(0.3f), Ramp(0.75f), smoothstep(0.15f, 0.75f, lum * (0.35f + 0.85f * Light(n)))) * (0.16f + 0.6f * Light(n));
    fur = fur + Ramp(0.75f) * (pow(shine, 4f) * 0.2f);
    float3 m = float3(abs(p.X - 0.02f), p.Y, p.Z);
    float field = Noise3(m * 4.4f + float3(5f, 2f, 5f), 64f);
    float mark = 1f - abs(frac(field * 4f) - 0.5f) * 2f;
    float wave = 0.35f + 0.65f * pow(0.5f + 0.5f * sin((p.Y - t + field) * 6.2831853f), 2f);
    float line = smoothstep(0.84f, 0.92f, mark);
    fur = Mix(fur, Ramp(0.1f + wave * 0.2f), line * P.Marks * 1.4f) + Ramp(0.3f) * (smoothstep(0.6f, 0.9f, mark) * wave * 0.3f * P.Marks);

    float fire = Fbm3(float3(p.X * 8f, p.Y * 6f - t * 5f, p.Z * 8f), 5f);
    float burn = smoothstep(0.5f, 0.78f, fire + smoothstep(0.3f, -0.6f, p.Y) * 0.22f);
    fur = fur + Ramp(0.26f + burn * 0.14f) * (burn * P.Fire * 0.7f);
    float eye = smoothstep(0.16f, 0.08f, lum) * smoothstep(0f, 0.1f, p.Y) * smoothstep(0.1f, 0.25f, p.Z);
    fur = Mix(fur, Ramp(0.45f) * 1.15f, eye);
    float4 silk = Ramp(1f) * (0.25f + 0.75f * Light(n) + shine * 0.3f);
    float4 ground = Mix(Ramp(0.06f), Ramp(0.45f), lum * Light(n)) * 0.6f + Ramp(0.3f) * (burn * 0.6f);
    float4 color = Mix(Mix(fur, ground, snow), silk, saturate(red + green));

    float4 made = color + Ramp(0.4f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.55f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float body = smoothstep(-0.5f, -0.3f, p.Y) * smoothstep(0.5f, 0.2f, p.Z);
    float w = Noise3(float3(p.X * 8f, p.Y * 6f - t * 5f, p.Z * 8f), 5f);
    return n * (w * w * 0.03f * body * P.Fire * P.Intensity);
}

== shell FoxfireSpiritBlueFlame add all | Blue flame | Llama azul
palette: #041050 #1450e0 #36b0ff #b0f0ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Height=0.6 Height|Altura

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float warp = Noise3(float3(p.X * 4.8f, p.Y * 4f - t * 6f, p.Z * 4.8f), 6f);
    float f = Fbm3(float3(p.X * 8f + warp * 1.3f, p.Y * 4.8f - t * 6f, p.Z * 8f + warp), 6f);
    float side = 1f - 0.55f * saturate(abs(dot(n, Eye(p))));
    float a = smoothstep(0.48f, 0.74f, f) * smoothstep(-0.5f, 0.35f, p.Y) * side;
    float4 c = Ramp(0.2f + a * 0.42f);
    c.W = saturate(a * 0.85f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 4f - t * 6f, p.Z * 5f), 6f);
    return n * 0.02f + float3(0.02f * sin((p.Y * 1.5f - t) * 6.2831853f), 0.18f * w * w, 0f) * (0.4f + P.Height);
}

== shell FoxfireSpiritWisps add all | Wisps | Fuegos fatuos
palette: #0a3ad0 #2f9cff #80e8ff #d8faff #ffffff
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
    return n * 0.15f + float3(0f, 0.04f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 9f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.8f, q.Y - t * 4f, q.Z), 4f, 0.1f + P.Amount * 0.12f);
    float4 c = Ramp(0.25f + s * 0.6f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
