title: Sugar Glass | Cristal de caramelo
model: santa
loop: 5

== surface SugarGlass | Candy glass | Vidrio de caramelo
palette: #e01440 #ff6a8a #fff4ee #4ae8c0 #0a9a8a
controls: Intensity=0.8 Intensity|Intensidad, Swirl=0.65 Swirl|Remolino, Sugar=0.6 Sugar|Azúcar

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
    float3 eye = Eye(p);
    float shine = RoomLight(reflect(-eye, Carve(n, uv, 0.8f)));
    float face = saturate(abs(dot(n, eye)));
    float edge = pow(1f - face, 1.6f);

    float3 d = p - eye * 0.05f;
    float turn = atan2(d.Z, d.X) * 0.1591549f;
    float swirl = frac(turn * 3f + d.Y * 2.6f + (Noise3(p * 4f, 64f) - 0.5f) * 0.5f - t);
    float stripe = smoothstep(0.06f, 0.1f, swirl) * smoothstep(0.5f, 0.46f, swirl);
    float4 candy = Mix(Ramp(0.02f), Ramp(0.46f), stripe * P.Swirl * 1.35f);
    candy = candy * (0.26f + 0.66f * Light(n)) + Ramp(0.18f) * (edge * 0.8f);
    float mint = frac(swirl + p.Y * 1.5f);
    float4 green = Mix(Ramp(0.78f), Ramp(0.52f), smoothstep(0.62f, 0.7f, abs(mint - 0.5f) * 2f)) * (0.24f + 0.62f * Light(n)) + Ramp(0.75f) * (edge * 0.6f);
    float4 color = Mix(green, candy, red);

    float grain = Hash(floor(p * 120f) + float3(150f, 150f, 150f));
    float twinkle = pow(0.5f + 0.5f * sin((t * 2f + grain * 9f) * 6.2831853f), 6f);
    float4 sugar = Ramp(0.5f) * (0.36f + 0.55f * Light(n) + grain * 0.1f) + Ramp(0.5f) * (step(0.8f, grain) * twinkle * P.Sugar * 1.3f);
    color = Mix(color, sugar, white);
    float skin = Skin(tex) * smoothstep(0.45f, 0.55f, p.Y) * (1f - white) * (1f - red);
    color = Mix(color, tex * (Light(n) * 1.35f) + Ramp(0.25f) * 0.08f, skin * 0.85f);
    float4 glare = float4(1f, 1f, 1f, 1f) * (pow(shine, 5f) * 0.85f);

    float4 made = color + glare * (1f - white * 0.6f) + Ramp(0.3f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.8f) * 0.4f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = sin((p.Y * 2f - t) * 6.2831853f);
    return n * (w * 0.006f * P.Intensity);
}

== shell SugarGlassSugarDust add all | Sugar dust | Polvo de azúcar
palette: #ff4a78 #ff9ab8 #fff0f0 #a0ffe0 #ffffff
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
    return n * 0.08f + float3(0f, 0.01f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.1f);
    float spark = 1f - 0.7f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.05f + s * 0.95f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
