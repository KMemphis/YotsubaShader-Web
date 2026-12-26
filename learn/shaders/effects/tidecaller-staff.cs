title: Tidecaller Staff | Bastón de las mareas
model: staff
loop: 5

== surface TidecallerStaff | Bottled sea | Mar encerrado
palette: #03152c #0a4f7e #18b5c9 #9ff5e4 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Water=0.65 Water|Agua, Foam=0.6 Foam|Espuma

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

float Caustic(float3 q, float t)
{
    float a = Noise3(float3(q.X, q.Y - t * 4f, q.Z), 4f);
    float b = Noise3(float3(q.X * 1.3f + 7f, q.Y * 1.3f + t * 4f, q.Z * 1.3f), 4f);
    return pow(1f - abs(a - b), 14f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float r = length(q);
    float along = (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    float across = q.X * 0.829f - q.Y * 0.559f;
    float orb = smoothstep(0.115f, 0.1f, r);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 1.8f)));
    float wet = pow(shine, 3f);
    float lum = Lum(uv);

    float4 stone = Ramp(0.05f + lum * 0.5f + shine * 0.08f) * (0.5f + shine * 0.8f) + Ramp(0.9f) * (wet * 0.4f);

    float turn = atan2(p.Z, across) * 0.1591549f;
    float coil = abs(frac(turn + along * 4f - t * 2f + (Noise3(p * 12f, 64f) - 0.5f) * 0.22f) - 0.5f);
    float stream = smoothstep(0.2f, 0.1f, coil);
    float foam = exp(-abs(coil - 0.17f) * 45f);
    float web = Caustic(p * 14f, t);
    float4 water = Ramp(0.42f + web * 0.35f) * (0.6f + shine * 0.7f) + Ramp(0.8f) * (web * 0.4f);
    float4 color = Mix(stone, water, stream * P.Water) + Ramp(0.9f) * (foam * P.Foam * 0.6f);

    float level = 0.012f + 0.016f * sin((q.X * 6f + t) * 6.2831853f) + 0.01f * sin((q.X * 11f - t * 2f) * 6.2831853f);
    float under = smoothstep(0.006f, -0.006f, q.Y - level);
    float crest = exp(-abs(q.Y - level) * 130f);
    float4 sky = Mix(Ramp(0.18f), Ramp(0.5f), saturate(q.Y * 9f)) * 0.8f;
    float4 sea = Ramp(0.3f + Caustic(q * 34f, t) * 0.5f) * (0.9f + q.Y * 3f);
    float4 ball = Mix(sky, sea, under) + Ramp(1f) * (crest * 0.95f + wet * 0.55f) + Ramp(0.62f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 1.8f) * 0.9f);
    color = Mix(color, ball, orb);
    float near = smoothstep(0.4f, 0.12f, r) * (1f - orb);

    float4 made = color + Ramp(0.52f) * (near * 0.4f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.2f) * 0.55f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float orb = smoothstep(0.115f, 0.1f, length(q));
    float along = (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    return n * ((orb * 0.022f + 0.006f * sin((along * 4f - t * 2f) * 6.2831853f) * (1f - orb)) * P.Intensity);
}

== shell TidecallerStaffDroplets add all | Droplets | Gotas
palette: #0a4f7e #18b5c9 #6fe6e0 #c9fff4 #ffffff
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
    return n * 0.1f + float3(0f, 0.02f, 0f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.3f, q.Y - t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.4f + s * 0.6f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}

== shell TidecallerStaffSpray add back | Spray | Rocío
palette: #04243f #0a78a0 #22c8d0 #a8fff0 #ffffff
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
    float4 c = Ramp(0.2f + a * 0.35f);
    c.W = saturate(a * 0.8f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 4f, p.Z * 4f), 4f);
    return (n * (0.05f * (0.5f + w)) + float3(0f, 0.03f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}
