title: Singularity | Singularidad
model: orrery
loop: 4

== surface Singularity | Black hole | Agujero negro
palette: #050204 #6a1804 #ff7a18 #ffd48a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Disk=0.65 Disk|Disco, Ring=0.65 Light ring|Anillo de luz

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.005f, 0.15f, 0f);
    float r = length(q);
    float globe = smoothstep(0.352f, 0.344f, r);
    float3 eye = Eye(p);

    float3 miss = q - eye * dot(q, eye);
    float b = length(miss) / 0.326f;
    float3 side = normalize(cross(float3(0.25f, 1f, 0f), eye));
    float3 up = cross(eye, side);
    float sx = dot(miss, side) / 0.326f;
    float sy = dot(miss, up) / 0.326f;

    float a = atan2(sy, sx) * 0.1591549f;
    float swirl = Fbm3(float3(cos(a * 6.2831853f + b * 3f) * 3f, sin(a * 6.2831853f + b * 3f) * 3f, b * 7f - t * 4f), 4f);
    float photon = exp(-abs(b - 0.62f) * 42f);
    float lens = exp(-abs(b - 0.78f) * 8f) * smoothstep(0.58f, 0.66f, b);
    float disk = exp(-abs(sy + sx * 0.08f) * 17f) * smoothstep(1f, 0.55f, abs(sx) * 0.75f + 0.2f);
    float streak = 0.5f + 0.5f * sin((abs(sx) * 6f + swirl * 2f - t * 3f) * 6.2831853f);
    float beam = 0.75f + 0.45f * sx;
    float4 hole = Ramp(0.35f + swirl * 0.5f) * (lens * (0.35f + swirl) * P.Disk * 1.5f * beam);
    hole = hole + Ramp(0.85f) * (photon * P.Ring * 1.5f) + Ramp(0.45f + 0.4f * streak) * (disk * P.Disk * (0.7f + 0.6f * streak) * beam * 1.4f);

    float shine = RoomLight(reflect(-eye, Carve(n, uv, 1.8f)));
    float near = exp(-max(r - 0.33f, 0f) * 7f);
    float lit = saturate(-dot(n, normalize(q)) * 0.7f + 0.5f);
    float4 brass = Ramp(0.1f + shine * 0.25f) * (0.35f + shine * 1.1f) + Ramp(0.95f) * (pow(shine, 4f) * 0.4f);
    float glow = near * lit * (0.75f + 0.25f * sin((t * 2f + a) * 6.2831853f));
    float line = smoothstep(0.08f, 0.24f, Edge(uv, 0.0015f));
    brass = brass + Ramp(0.5f) * (glow * 0.85f + line * near * 0.5f);

    float4 made = Mix(brass, hole, globe) + Ramp(0.5f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2.6f) * 0.35f * (1f - globe));
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p - float3(0.005f, 0.15f, 0f);
    float pull = exp(-abs(length(q) - 0.4f) * 12f);
    return normalize(q) * (-0.012f * pull * (0.5f + 0.5f * sin(t * 6.2831853f)) * P.Intensity);
}

== shell SingularityCorona add back | Corona | Corona
palette: #1a0602 #a83206 #ff8a28 #ffd89a #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Size|Tamaño

float3 Eye(float3 p)
{
    return normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float facing = saturate(-dot(n, Eye(p)));
    float mist = Fbm3(float3(p.X * 6f, p.Y * 4.2f - t * 5f, p.Z * 6f), 5f);
    float a = pow(smoothstep(0.05f, 0.95f, facing), 2f) * smoothstep(0.26f, 0.7f, mist);
    float4 c = Ramp(0.18f + a * 0.4f);
    c.W = saturate(a * 0.7f) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = Noise3(float3(p.X * 4f, p.Y * 4f - t * 5f, p.Z * 4f), 5f);
    return (n * (0.045f * (0.5f + w)) + float3(0f, 0.01f * w * w, 0f)) * (0.4f + 1.2f * P.Size);
}

== shell SingularityInfallingDust add all | Infalling dust | Polvo que cae
palette: #4a1002 #e05a0c #ffa038 #ffe0a8 #ffffff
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
    float3 q = (p + Away(p, n)) * 15f;
    float s = Embers(float3(q.X + sin(q.Y * 0.8f) * 0.9f, q.Y - t * 5f, q.Z), 5f, 0.05f + P.Amount * 0.13f);
    float4 c = Ramp(0.45f + s * 0.5f);
    c.W = saturate(s) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
