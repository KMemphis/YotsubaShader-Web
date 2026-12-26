title: Winterheart Scepter | Cetro del invierno
model: staff
loop: 5

== surface WinterheartScepter | Frosted silver | Plata escarchada
palette: #0a1838 #3d6fb0 #9cd6f2 #e6f6ff #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Storm=0.65 Snowstorm|Ventisca, Ice=0.6 Ice|Hielo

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float Flake(float2 q)
{
    float a = atan2(q.Y, q.X) * 0.9549297f;
    float k = (abs(frac(a) - 0.5f)) * 1.0471976f;
    float r = length(q);
    float x = r * cos(k);
    float y = r * sin(k);
    float arm = smoothstep(0.045f, 0.02f, y) * step(r, 0.85f);
    float twig = smoothstep(0.07f, 0.03f, abs(frac((x - y * 0.6f) * 4.2f) - 0.5f) * 0.24f) * step(y, 0.3f - abs(x - 0.45f) * 0.5f) * step(0.12f, r);
    return saturate(arm + twig * 0.8f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float r = length(q);
    float along = (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    float orb = smoothstep(0.115f, 0.1f, r);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2f)));
    float rime = Fbm3(p * 24f, 64f);
    float4 silver = Ramp(0.22f + shine * 0.36f) * (0.32f + shine * 0.95f);
    float snow = smoothstep(0.5f, 0.72f, rime + n.Y * 0.22f + P.Ice * 0.14f);
    float4 color = Mix(silver, Ramp(0.86f) * (0.62f + 0.4f * Light(n)), snow * 0.85f);
    float run = pow(0.5f + 0.5f * sin((along * 2f - t) * 6.2831853f), 8f);
    color = color + Ramp(0.55f) * (run * smoothstep(0.05f, 0.2f, Edge(uv, 0.0015f)) * 0.95f);

    float3 eye = Eye(p);
    float3 side = normalize(cross(float3(0f, 1f, 0f), eye));
    float3 up = cross(eye, side);
    float2 f = float2(dot(q, side), dot(q, up)) * 10f;
    float a = t * 1.0471976f;
    float flake = Flake(float2(f.X * cos(a) - f.Y * sin(a), f.X * sin(a) + f.Y * cos(a)) * 1.15f);
    float storm = Embers(float3(q.X * 48f, q.Y * 48f + t * 9f, q.Z * 48f + 3f), 9f, 0.4f * P.Storm);
    float swirl = Fbm3(float3(q.X * 12f, q.Y * 12f + t * 3f, q.Z * 12f), 3f);
    float4 ball = Ramp(0.08f + swirl * 0.36f) + Ramp(0.95f) * (flake * 0.95f + storm * 0.75f + pow(shine, 4f) * 0.5f) + Ramp(0.6f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.8f) * 0.95f);
    color = Mix(color, ball, orb);

    float4 made = color + Ramp(0.6f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.55f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float r = length(p - float3(0.34f, 0.57f, 0f));
    float orb = smoothstep(0.115f, 0.1f, r);
    float spike = pow(Noise3(float3(p.X * 20f, p.Y * 6f, p.Z * 20f), 64f), 4f);
    return (n * (orb * 0.025f) + float3(0f, -0.32f * spike * P.Ice * (1f - orb) * saturate(0.6f - n.Y), 0f)) * P.Intensity;
}

== shell WinterheartScepterSnow add all | Snow | Nieve
palette: #3d6fb0 #9cd6f2 #cdeeff #eefaff #ffffff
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
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.6f, q.Y + t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.55f + s * 0.45f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
