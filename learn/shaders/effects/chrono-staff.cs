title: Chrono Staff | Bastón del tiempo
model: staff
loop: 6

== surface ChronoStaff | Brass and time | Latón y tiempo
palette: #0a1a22 #7a4a16 #1fd0c0 #ffd27a #fffdf0
controls: Intensity=0.8 Intensity|Intensidad, Clock=0.7 Clock|Reloj, Marks=0.65 Marks|Marcas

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
    float3 q = p - float3(0.34f, 0.57f, 0f);
    float r = length(q);
    float along = (q.X * 0.559f + q.Y * 0.829f + 1.63f) / 1.63f;
    float orb = smoothstep(0.115f, 0.1f, r);
    float shine = RoomLight(reflect(-Eye(p), Carve(n, uv, 2.2f)));
    float band = step(0.5f, frac(along * 11f));
    float4 brass = Mix(Ramp(0.25f), Ramp(0.76f), 0.25f + shine * 0.55f) * (0.3f + shine * 1.05f);
    float4 enamel = Ramp(0.05f) * (0.8f + shine) + Ramp(0.5f) * (0.1f + pow(shine, 2f) * 0.45f);
    float4 color = Mix(enamel, brass, saturate(band * 0.8f + smoothstep(0.82f, 0.86f, along)));

    float mark = floor(along * 22f);
    float now = floor(frac(t) * 22f);
    float gap = Wrap(now - mark + 44f, 22f);
    float lit = exp(-gap * 0.35f);
    float tick = smoothstep(0.3f, 0.2f, abs(frac(along * 22f) - 0.5f));
    float line = smoothstep(0.06f, 0.2f, Edge(uv, 0.0015f));
    color = color + Ramp(0.52f) * ((line * 0.35f + tick * lit * 1.1f) * P.Marks) + Ramp(0.85f) * (tick * lit * lit * P.Marks * 0.5f);

    float3 eye = Eye(p);
    float3 side = normalize(cross(float3(0f, 1f, 0f), eye));
    float3 up = cross(eye, side);
    float2 f = float2(dot(q, side), dot(q, up)) * 10f;
    float a = atan2(f.X, f.Y) * 0.1591549f;
    float d = length(f);
    float hours = smoothstep(0.1f, 0.05f, abs(frac(a * 12f + 0.5f) - 0.5f)) * smoothstep(0.62f, 0.66f, d) * smoothstep(0.86f, 0.82f, d);
    float ring = smoothstep(0.035f, 0.01f, abs(d - 0.92f)) + smoothstep(0.03f, 0.01f, abs(d - 0.56f));
    float fast = frac(a - t * 3f + 0.5f) - 0.5f;
    float slow = frac(a - t + 0.5f) - 0.5f;
    float hands = smoothstep(0.05f, 0.02f, abs(fast) * d * 6.28f) * step(d, 0.8f) + smoothstep(0.07f, 0.03f, abs(slow) * d * 6.28f) * step(d, 0.5f);
    float trail = pow(1f - frac(t * 3f - a), 5f) * step(d, 0.9f);
    float4 face = Ramp(0.05f) + Ramp(0.45f) * (0.25f + trail * 0.75f) + Ramp(0.82f) * (saturate(hours + ring + hands) * P.Clock * 1.4f) + Ramp(0.6f) * (pow(1f - saturate(abs(dot(n, Eye(p)))), 2f) * 0.8f);
    color = Mix(color, face, orb);
    float near = smoothstep(0.4f, 0.12f, r) * (1f - orb);

    float4 made = color + Ramp(0.5f) * (near * 0.3f + pow(1f - saturate(abs(dot(n, Eye(p)))), 2.4f) * 0.45f);
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float r = length(p - float3(0.34f, 0.57f, 0f));
    return n * (smoothstep(0.115f, 0.1f, r) * 0.025f * P.Intensity);
}

== shell ChronoStaffTimeRings add all | Time rings | Anillos de tiempo
palette: #06343a #12a89c #3ff0dc #ffe2a0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Size=0.5 Spacing|Separación

float3 Away(float3 p, float3 n)
{
    return n * (0.07f * (0.5f + P.Size));
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = p + Away(p, n);

    float h = (q.Y + q.X * 0.7f) - t;
    float d = abs(frac(h) - 0.5f) / 2f;
    float fade = smoothstep(-1f, -0.6f, p.Y) * smoothstep(1f, 0.6f, p.Y);
    float dash = smoothstep(0.25f, 0.4f, abs(frac(atan2(q.Z, q.X) * 3.8197186f + t * 2f) - 0.5f) + 0.12f);
    float a = (exp(-d * 280f) * (0.35f + 0.65f * dash) + exp(-d * 49f) * 0.25f) * fade;
    float4 c = Ramp(0.35f + a * 0.5f);
    c.W = saturate(a) * P.Intensity;
    return c;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    return Away(p, n);
}
