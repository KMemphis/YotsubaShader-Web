title: Chameleon Racer | Pintura camaleón
model: car
loop: 5

== surface ChameleonRacer | Flip paint | Pintura camaleón
palette: #4a12c8 #0a6ae0 #12d8a0 #ffc838 #ff4f9a
controls: Intensity=0.8 Intensity|Intensidad, Shift=0.6 Color shift|Cambio de color, Flakes=0.6 Flakes|Escamas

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
    float lum = Lum(uv);
    float3 eye = Eye(p);
    float3 c = Carve(n, uv, 0.35f);
    float face = saturate(abs(dot(c, eye)));
    float3 r = reflect(-eye, c);

    float x = frac(face * lerp(0.4f, 1.3f, P.Shift) + p.Z * 0.22f + p.Y * 0.35f + t);
    float4 paint = Ramp(abs(x * 2f - 1f));
    float4 next = Ramp(abs(frac(x + 0.14f) * 2f - 1f));
    float shine = RoomLight(r);
    float4 body = paint * (0.2f + 0.62f * Light(n)) + next * (pow(shine, 1.6f) * 0.5f);

    float3 cell = floor(p * 150f);
    float h = Hash(cell);
    float flash = pow(saturate(dot(normalize(float3(h - 0.5f, Hash(cell + float3(3f, 0f, 0f)) - 0.2f, Hash(cell + float3(0f, 5f, 0f)) - 0.5f)), r)), 6f);
    float twinkle = 0.6f + 0.4f * sin((t * 3f + h * 7f) * 6.2831853f);
    body = body + (next + float4(0.35f, 0.35f, 0.35f, 0f)) * (step(0.55f, h) * flash * twinkle * P.Flakes * 1.7f);
    float4 white = float4(1f, 1f, 1f, 1f);
    body = body + white * (pow(shine, 5f) * 0.65f);
    float sweep = exp(-abs(frac(p.Z * 0.45f + p.Y * 0.3f - t) - 0.5f) * 34f);
    body = body + white * (sweep * 0.32f);

    float trim = smoothstep(0.2f, 0.1f, lum + (p.Y + 0.08f) * 0.35f);
    float zc = lerp(-0.57f, 0.5f, step(0f, p.Z));
    float wheel = smoothstep(0.19f, 0.17f, length(float2(p.Z - zc, p.Y + 0.2f)));
    float4 black = float4(0.02f, 0.02f, 0.03f, 1f) + white * (pow(shine, 2f) * 0.22f) + paint * 0.05f;
    float4 color = Mix(body, black, saturate(trim + wheel * 0.85f));

    float4 made = color + next * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.5f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    return float3(0f, 0.003f * sin(t * 6.2831853f) * smoothstep(-0.15f, 0.1f, p.Y), 0f) * P.Intensity;
}

== shell ChameleonRacerSparkle add all | Sparkle | Centelleo
palette: #7a3aff #2f9cff #3ff0b8 #ffe07a #ff8ac0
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
    return n * 0.06f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 16f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 3f, q.Z), 3f, 0.05f + P.Amount * 0.05f);
    float spark = 1f - 0.8f * (0.5f + 0.5f * sin((t * 3f + p.X * 3f + p.Z * 2f) * 6.2831853f));
    float4 c = Ramp(0.05f + s * 0.95f);
    c.W = saturate(s * spark) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
