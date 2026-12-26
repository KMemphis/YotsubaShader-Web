title: Liquid Chrome | Cromo líquido
model: car
loop: 4

== surface LiquidChrome | Liquid chrome | Cromo líquido
palette: #06050d #5230b8 #ff5f2e #ffcfa0 #ffffff
controls: Intensity=0.8 Intensity|Intensidad, Ripples=0.5 Ripples|Ondas, Sunset=0.6 Sunset|Atardecer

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

float4 Tint(float4 c, float light)
{
    return float4(c.X * light, c.Y * light, c.Z * light, 1f);
}

float4 Sky(float3 r)
{
    float h = r.Y + sin(r.X * 3f) * 0.05f;
    float4 ground = Ramp(0.02f + saturate(-h) * 0.12f) * 0.7f;
    float4 sky = Mix(Ramp(0.55f), Ramp(0.24f), smoothstep(0.02f, 0.3f, h)) * (0.7f + 0.5f * P.Sunset);
    sky = Mix(sky, Ramp(0.96f), smoothstep(0.22f, 0.62f, h + r.X * 0.2f));
    float line = exp(-abs(h - 0.03f) * 26f);
    return Mix(ground, sky, smoothstep(-0.02f, 0.03f, h)) + Ramp(0.66f) * (line * 0.85f * P.Sunset);
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float3 q = float3(p.X * 5f, p.Y * 5f - t * 3f, p.Z * 5f);
    float rx = Noise3(q, 3f) - 0.5f;
    float rz = Noise3(q + float3(9.3f, 0f, 4.1f), 3f) - 0.5f;
    float3 c = normalize(Carve(n, uv, 0.25f) + float3(rx, 0f, rz) * (0.5f * P.Ripples));
    float3 eye = Eye(p);
    float3 r = reflect(-eye, c);
    float f = pow(1f - saturate(abs(dot(c, eye))), 3f);
    float4 mirror = Sky(r) * (0.82f + 0.4f * f);

    float lum = Lum(uv);
    float gap = smoothstep(0.14f, 0.05f, lum) * 0.85f;
    float seam = smoothstep(0.14f, 0.34f, Edge(uv, 0.0016f));
    float4 color = Mix(mirror, Ramp(0.02f) * (1f + f * 6f), saturate(gap + seam * 0.35f));

    float bar = smoothstep(0.02f, 0.004f, abs(p.Y + 0.2f)) * smoothstep(0.55f, 0.75f, abs(p.Z));
    float glow = exp(-abs(p.Y + 0.24f) * 9f) * 0.35f;
    float sweep = smoothstep(0.05f, 0f, abs(frac(p.Z * 0.5f + p.Y * 0.25f - t) - 0.5f));
    color = color + Ramp(0.52f) * (glow + bar * 1.4f) + Ramp(1f) * (sweep * 0.5f * (1f - gap));

    float4 made = color;
    float4 plain = Tint(BaseColor(uv), Light(n));
    made = Mix(plain, Tint(saturate(made), 1f), saturate(P.Intensity * 1.25f));
    made.W = BaseColor(uv).W;
    return made;
}

float3 Displace(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float w = sin((p.Z * 1.5f - t) * 6.2831853f) * sin((p.X * 1.2f + t) * 6.2831853f);
    return normalize(p + float3(0f, 0.001f, 0f)) * (w * 0.007f * P.Ripples * P.Intensity);
}
