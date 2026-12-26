title: Neon Car | Coche de neón
model: car
loop: 3.2

== surface NeonCar | Neon bodywork | Carrocería neón
palette: #07060f #2b1058 #ff1f8f #19e3ff #f4fbff
controls: Intensity=0.75 Intensity|Intensidad, Sweep=0.7 Light sweep|Barrido de luz, Detail=0.5 Detail lines|Líneas de detalle, Headlights=0.8 Headlights|Faros

float Neon(float d, float width)
{
    float a = abs(d);
    float core = 1f - smoothstep(width * 0.6f, width * 1.4f, a);
    float halo = exp(-a * 38f) * 0.28f;
    return core + halo;
}

float Between(float v, float low, float high)
{
    return smoothstep(low - 0.015f, low + 0.015f, v) * (1f - smoothstep(high - 0.015f, high + 0.015f, v));
}

float Paint(float2 uv)
{
    float4 c = BaseColor(uv);
    return (c.X - c.Z) / (c.X + c.Y + c.Z + 0.15f) + (c.X + c.Y + c.Z) * 0.25f;
}

float4 Surface(float3 p, float3 n, float2 uv)
{
    float t = frac(P.Phase);
    float turn = t * 6.2831853f;
    float4 skin = BaseColor(uv);
    float luma = (skin.X + skin.Y + skin.Z) / 3f;
    float side = abs(p.X);
    float4 pink = Ramp(0.5f);
    float4 cyan = Ramp(0.75f);
    float4 white = Ramp(1f);

    float3 eye = normalize(float3(P.CameraPos.X - p.X, P.CameraPos.Y - p.Y, P.CameraPos.Z - p.Z));
    float3 bounce = reflect(eye * -1f, n);
    float rim = Fresnel(p, n);
    float horizon = exp(-abs(bounce.Y - 0.12f) * 9f);
    float sky = smoothstep(0.1f, 0.9f, bounce.Y);
    float shine = pow(saturate(dot(bounce, normalize(float3(0.4f, 0.8f, 0.5f)))), 36f);
    float4 color = Ramp(0.04f + luma * 0.12f) * (0.5f + 0.6f * Light(n));
    color = color + Ramp(0.25f) * (sky * 0.45f + rim * 0.5f);
    color = color + pink * (horizon * 0.12f);
    color = color + white * (shine * 0.45f);

    float axle = p.Z > 0f ? 0.5f : -0.53f;
    float wy = p.Y + 0.2f;
    float wz = p.Z - axle;
    float radius = sqrt(wy * wy + wz * wz);
    float outer = smoothstep(0.22f, 0.27f, side);
    float inWheel = outer * (1f - smoothstep(0.175f, 0.195f, radius));
    float body = 1f - inWheel;

    float flank = smoothstep(0.45f, 0.7f, abs(n.X)) * body;
    float top = smoothstep(0.55f, 0.8f, n.Y) * body;
    float belt = Neon(p.Y - 0.1f, 0.007f) * flank;
    float sill = Neon(p.Y + 0.15f, 0.007f) * flank;
    float doors = (Neon(p.Z - 0.2f, 0.006f) + Neon(p.Z + 0.2f, 0.006f)) * flank * Between(p.Y, -0.15f, 0.1f);
    float hood = Neon(side - 0.17f, 0.007f) * top;
    float cross = (Neon(p.Z - 0.7f, 0.007f) + Neon(p.Z - 0.27f, 0.007f) + Neon(p.Z + 0.68f, 0.007f)) * top;
    float arch = Neon(radius - 0.215f, 0.007f) * outer * smoothstep(-0.2f, -0.14f, p.Y);

    float here = Paint(uv);
    float dx = Paint(float2(uv.X + 0.0025f, uv.Y)) - here;
    float dy = Paint(float2(uv.X, uv.Y + 0.0025f)) - here;
    float seam = smoothstep(0.1f, 0.24f, sqrt(dx * dx + dy * dy)) * body * P.Detail;

    float hoodLine = p.Y - (0.21f - 0.17f * p.Z);
    float hoodSpike = smoothstep(0.015f, 0.06f, hoodLine) * smoothstep(0.36f, 0.42f, p.Z) * smoothstep(0.2f, 0.25f, side);
    float roofSpike = smoothstep(0.315f, 0.35f, p.Y) * smoothstep(0.16f, 0.21f, side);
    float teeth = smoothstep(0.78f, 0.84f, p.Z) * (1f - smoothstep(-0.25f, -0.16f, p.Y));
    float spikes = saturate(hoodSpike + roofSpike + teeth) * (0.45f + 0.55f * rim);

    float angle = atan2(wy, wz + 0.0001f);
    float chase = 0.65f + 0.35f * cos(angle * 3f + turn * 2f);
    float rings = (Neon(radius - 0.16f, 0.007f) + Neon(radius - 0.095f, 0.007f)) * inWheel * chase;
    float hub = smoothstep(0.18f, 0.45f, luma) * inWheel * (1f - smoothstep(0.1f, 0.12f, radius));

    float head = lerp(1.2f, -1.3f, t);
    float behind = p.Z - head;
    float ends = smoothstep(0f, 0.06f, t) * (1f - smoothstep(0.88f, 1f, t));
    float trail = behind > 0f ? exp(-behind * 5f) : exp(behind * 45f);
    float beam = exp(-behind * behind * 500f);
    float sweep = trail * ends * P.Sweep;
    beam = beam * ends * P.Sweep;

    float power = lerp(0.3f, 1.25f, P.Intensity) * (0.92f + 0.08f * sin(turn * 2f)) * (0.8f + sweep * 1.5f);
    float pinkLines = belt + hood + arch + spikes * 0.9f + seam * 0.55f * step(0f, p.Y);
    float cyanLines = sill + doors + cross + rings + hub * 0.6f + seam * 0.55f * step(p.Y, 0f);
    pinkLines = min(pinkLines, 1.3f);
    cyanLines = min(cyanLines, 1.3f);
    color = color + pink * (pinkLines * power) + cyan * (cyanLines * power);
    color = color + white * (saturate(pinkLines + cyanLines - 0.7f) * 0.25f * power);
    color = color + Mix(pink, cyan, saturate(p.Y * 2f + 0.5f)) * (sweep * (0.12f + 0.25f * rim));
    color = color + white * (beam * (0.35f + 0.35f * Light(n)));

    float lx = side - 0.29f;
    float ly = p.Y - 0.02f;
    float lamp = sqrt(lx * lx + ly * ly);
    float front = smoothstep(0.62f, 0.7f, p.Z);
    float bulb = (1f - smoothstep(0.045f, 0.065f, lamp)) * front;
    float glow = exp(-lamp * 14f) * front;
    float lit = P.Headlights * (0.9f + 0.1f * sin(turn));
    color = Mix(color, white * (0.8f + luma * 0.6f), saturate(bulb * lit * 1.2f));
    color = color + cyan * (glow * lit * 0.6f);
    float red = smoothstep(0.12f, 0.3f, skin.X - skin.Y);
    float tail = red * (1f - smoothstep(-0.82f, -0.76f, p.Z)) * smoothstep(0.4f, 0.7f, -n.Z);
    color = color + pink * (tail * lit);

    color = Mix(skin * Light(n), color, smoothstep(0f, 0.35f, P.Intensity));
    color.W = 1f;
    return color;
}
