title: Galaxy Fox | Zorro galaxia
model: fox
loop: 6

== surface GalaxyFox | Night sky | Cielo nocturno
palette: #070524 #3a2ab0 #d048c8 #6ad8ff #fffaf0
controls: Intensity=0.8 Intensity|Intensidad, Nebula=0.6 Nebula|Nebulosa, Stars=0.65 Stars|Estrellas

float Lum(float2 uv)
{
    float4 c = BaseColor(uv);
    return c.X * 0.3f + c.Y * 0.59f + c.Z * 0.11f;
}

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float lum = Lum(uv);
    float cloth = saturate(smoothstep(0.15f, 0.3f, tex.X - max(tex.Y, tex.Z)) + smoothstep(0.03f, 0.1f, tex.Y - tex.X));
    float shade = Light(n) * (0.4f + lum * 0.7f);
    float3 d = p * 2.6f + Eye(p) * 0.9f;
    float warp = Fbm3(float3(d.X * 1.5f, d.Y * 1.5f - t * 2f, d.Z * 1.5f), 2f);
    float gas = Fbm3(float3(d.X * 3f + warp * 2.4f, d.Y * 3f + t * 2f, d.Z * 3f), 2f);
    float body = smoothstep(0.38f, 0.7f, gas) * P.Nebula * 1.6f;
    float4 color = Ramp(0.03f + warp * 0.2f) * (0.45f + shade * 0.8f) + Ramp(0.28f + 0.46f * smoothstep(0.35f, 0.65f, warp)) * (body * (0.25f + shade * 0.75f));

    float3 q = p - float3(0.02f, -0.22f, 0.3f);
    float r = length(q);
    float turn = atan2(q.Y, q.X);
    float arm = pow(0.5f + 0.5f * sin(turn * 2f + r * 34f - t * 6.2831853f), 3f);
    float disk = exp(-r * 8f);
    color = color + Ramp(0.62f) * (arm * disk * 1.1f) + Ramp(0.98f) * (exp(-r * 24f) * 1.1f);
    color = color + Ramp(1f) * (Stars(p, 26f, P.Stars * 0.3f) * 1.3f + Stars(p, 52f, P.Stars * 0.26f) * 0.8f);

    float eye = smoothstep(0.16f, 0.08f, lum) * smoothstep(0f, 0.1f, p.Y) * smoothstep(0.1f, 0.25f, p.Z);
    color = Mix(color, Ramp(0.88f) * 1.1f, eye);
    float glow = 0.6f + 0.4f * sin((p.X * 1.5f + p.Y - t) * 6.2831853f);
    color = Mix(color, Mix(Ramp(0.76f), Ramp(1f), glow) * (0.35f + 0.8f * Light(n)), cloth);

    float4 made = color + Mix(Ramp(0.5f), Ramp(0.76f), 0.5f + 0.5f * n.Y) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.95f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 2f, p.Z * 4f), 2f) - 0.5f;
    return n * (w * 0.014f * smoothstep(-0.55f, -0.4f, p.Y) * P.Intensity);
}

== shell GalaxyFoxStardust add all | Stardust | Polvo de estrellas
palette: #4a3ad0 #d05ad0 #7ae0ff #ffe8f8 #ffffff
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
    return n * 0.12f + float3(0f, 0.03f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 4f, q.Z), 4f, 0.05f + P.Amount * 0.12f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.15f + s * 0.85f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
