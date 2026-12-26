title: Cyber Circuit | Cíber circuito
model: runner
loop: 3

== surface CyberCircuit | Circuits | Circuitos
palette: #12052e #ff1fd1 #8a4dff #00e5ff #eaffff
controls: Intensity=0.75 Intensity|Intensidad, Density=0.5 Density|Densidad, Shine=0.7 Goggle and cell shine|Brillo de gafas y celdas

float Arm(float x, float y, float from, float to)
{
    float dx = x - clamp(x, from, to);
    return sqrt(dx * dx + y * y);
}

float Trace(float u, float v, float plane)
{
    float i = floor(u);
    float j = floor(v);
    float x = u - i - 0.5f;
    float y = v - j - 0.5f;
    float right = step(Hash(float3(i, j, plane)), 0.5f);
    float left = step(Hash(float3(i - 1f, j, plane)), 0.5f);
    float up = step(Hash(float3(i, j, plane + 17f)), 0.45f);
    float down = step(Hash(float3(i, j - 1f, plane + 17f)), 0.45f);
    float d = 1f;
    if (right > 0.5f) d = min(d, Arm(x, y, 0f, 0.5f));
    if (left > 0.5f) d = min(d, Arm(x, y, -0.5f, 0f));
    if (up > 0.5f) d = min(d, Arm(y, x, 0f, 0.5f));
    if (down > 0.5f) d = min(d, Arm(y, x, -0.5f, 0f));
    float links = right + left + up + down;
    float r = sqrt(x * x + y * y);
    if (links > 0.5f && links < 1.5f) d = min(d, abs(r - 0.17f));
    if (links > 2.5f) d = min(d, max(r - 0.13f, 0f));
    return d;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float4 tex = BaseColor(uv);
    float bright = (tex.X + tex.Y + tex.Z) / 3f;

    float skin = smoothstep(0.08f, 0.17f, tex.X - tex.Z) * smoothstep(0.18f, 0.32f, tex.X);
    float head = smoothstep(0.51f, 0.57f, p.Y);
    float gear = (1f - skin) * (1f - head);

    float cell = smoothstep(0.12f, 0.3f, min(tex.Y, tex.Z) - tex.X) * smoothstep(0.25f, 0.45f, tex.Z);

    float scale = lerp(11f, 22f, P.Density);
    float ax = abs(n.X);
    float ay = abs(n.Y);
    float az = abs(n.Z);
    float dist = 1f;
    if (az >= ax && az >= ay) dist = Trace(p.X * scale, p.Y * scale, 3f);
    else if (ax >= ay) dist = Trace(p.Z * scale, p.Y * scale, 41f);
    else dist = Trace(p.X * scale, p.Z * scale, 79f);
    dist = dist / scale;

    float wire = 1f - smoothstep(0.0028f, 0.0065f, dist);
    float halo = 1f - smoothstep(0.003f, 0.022f, dist);

    float zone = smoothstep(0.47f, 0.53f, Noise3(float3(p.X * 3.5f + 7f, p.Y * 3.5f, p.Z * 3.5f), 64f));
    float4 neon = Mix(Ramp(0.75f), Ramp(0.25f), zone);

    float warp = Noise3(float3(p.X * 2f, p.Y * 2f, p.Z * 2f), 64f);
    float travel = frac(p.Y * 1.7f + p.X * 0.9f + p.Z * 0.6f + warp * 0.8f - t * 3f);
    float pulse = pow(travel, 6f);

    float power = P.Intensity;
    float amount = gear * (1f - cell);
    float4 color = tex * (Light(n) * (1f - 0.35f * power * amount));
    color = Mix(color, neon * (0.75f + 0.25f * Light(n)), saturate(wire * amount * power * 1.5f));
    color = color + neon * (halo * amount * power * (0.15f + pulse * 0.9f));
    color = color + Ramp(1f) * (wire * pulse * amount * power);
    color = color + neon * (Fresnel(p, n) * gear * power * 0.35f);

    float beat = 0.5f + 0.5f * sin(t * 12.56637f);
    float glint = pow(saturate(1f - abs(frac((p.X + p.Y) * 3f - t * 2f) - 0.5f) * 5f), 2f);
    float shine = cell * P.Shine * saturate(power * 2f);
    color = Mix(color, Ramp(0.75f), shine * (0.55f + 0.35f * beat));
    color = color + Ramp(1f) * (shine * (glint * 0.9f + beat * 0.15f));
    color.W = 1f;
    return color;
}
