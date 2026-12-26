title: Mercury Beast | Bestia de mercurio
model: beast
loop: 5

== surface MercuryBeast | Mercury | Mercurio
palette: #07080c #2c3a52 #8fa6c4 #ffb45a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Ripples=0.6 Ripples|Ondas, Lights=0.6 Lights|Luces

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float3 q = float3(p.X * 7f, p.Y * 7f - t * 4f, p.Z * 7f);
    float3 wob = float3(Noise3(q, 4f), Noise3(q + float3(7.7f, 0f, 3.1f), 4f), Noise3(q + float3(2.3f, 0f, 8.9f), 4f)) - float3(0.5f, 0.5f, 0.5f);
    float3 c = normalize(Carve(n, uv, 0.6f) + wob * (0.8f * P.Ripples));
    float3 eye = Eye(p);
    float3 r = reflect(-eye, c);

    float a = t * 6.2831853f;
    float cold = pow(saturate(dot(r, normalize(float3(cos(a), 0.5f, sin(a))))), 9f);
    float warm = pow(saturate(dot(r, normalize(float3(-cos(a), 0.15f, -sin(a))))), 9f);
    float h = r.Y;
    float4 mirror = Mix(Ramp(0.02f), Ramp(0.42f), smoothstep(-0.25f, 0.55f, h));
    mirror = mirror + Ramp(0.97f) * (smoothstep(0.5f, 0.85f, h) * 0.75f + exp(-abs(h + 0.05f) * 18f) * 0.55f);
    mirror = mirror * (0.75f + 0.5f * pow(1f - saturate(abs(dot(c, eye))), 3f));
    float4 color = mirror + Ramp(0.4f) * (cold * P.Lights * 1.5f) + Ramp(0.75f) * (warm * P.Lights * 1.5f);
    float gap = smoothstep(0.1f, 0.03f, Lum(uv)) * 0.4f;
    color = color * (1f - gap);
    float hot = smoothstep(0.12f, 0.35f, tex.X - max(tex.Y, tex.Z));
    color = Mix(color, Ramp(0.78f) * 1.2f, hot * (0.7f + 0.3f * sin(t * 12.566371f)));

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 5f, p.Y * 5f - t * 4f, p.Z * 5f), 4f);
    return n * ((w - 0.45f) * 0.045f * P.Ripples * P.Intensity);
}

== shell MercuryBeastMetalBeads add all | Metal beads | Gotas de metal
palette: #2c3a52 #8fa6c4 #c8d8ee #ffe0b0 #ffffff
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
    return n * 0.11f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 13f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.08f);
    float4 c = Ramp(0.3f + s * 0.7f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
