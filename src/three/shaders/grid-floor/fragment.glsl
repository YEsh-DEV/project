varying vec2 vUv;
varying vec3 vNormal;

uniform vec3 uColor;       // Base dark color
uniform vec3 uLineColor;   // Star highlight color
uniform float uOpacity;    // Controlled by scene transition
uniform float uTime;       // Animates star movement and nebula drift
uniform float uProgress;   // Controlled by scroll progress

#define FOG_START 0.25

// Pseudo-random hash function for star placement
float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

// 2D Noise for nebula clouds
float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Fractional Brownian Motion (FBM) for gas textures
float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 4; ++i) {
        v += a * noise(p);
        p = rot * p * 2.0 + shift;
        a *= 0.5;
    }
    return v;
}

// Layered Star Generator with size parameter
float stars(vec2 uv, float threshold, float speed, float size) {
    vec2 starUv = uv;
    starUv.y += uTime * speed; // Move stars forward along the curved plane
    
    vec2 ipos = floor(starUv);
    vec2 fpos = fract(starUv);
    
    float r = hash(ipos);
    float star = 0.0;
    
    if (r > threshold) {
        vec2 center = vec2(hash(ipos + 12.3), hash(ipos + 45.6)) * 0.6 + 0.2;
        float dist = distance(fpos, center);
        
        // Twinkling effect (speeds vary based on cell random value)
        float twinkle = sin(uTime * (2.0 + r * 4.0) + r * 10.0) * 0.5 + 0.5;
        
        // Draw a sharp, tiny star dot
        star = smoothstep(size, 0.0, dist) * (0.2 + 0.8 * twinkle);
    }
    return star;
}

void main() {
    // 1. Render the space nebula (extremely dark, near-black space dust for organic depth)
    vec2 nebulaUv = vUv * 2.0;
    nebulaUv.y -= uTime * 0.02;
    
    float n = fbm(nebulaUv + fbm(nebulaUv + uTime * 0.01));
    
    // Space colors: Set to near-black to ensure a dark, deep space background
    vec3 spaceBlack = vec3(0.00, 0.00, 0.00); // Pure black base
    vec3 deepPurple = vec3(0.015, 0.005, 0.025); // Ultra-faint purple dust
    vec3 deepBlue   = vec3(0.005, 0.010, 0.020); // Ultra-faint blue dust
    vec3 cyanGlow   = vec3(0.000, 0.015, 0.020); // Ultra-faint cyan highlights
    
    vec3 nebulaColor = mix(deepBlue, deepPurple, n);
    nebulaColor = mix(spaceBlack, nebulaColor, n * 1.2);
    nebulaColor += cyanGlow * pow(n, 3.0) * 1.5;

    // 2. Render layered starfield (parallax depth with small, dense, twinkling stars)
    vec2 starUvBase = vUv * 48.0; // Increased scale from 20.0 to 48.0 for much smaller and denser stars
    
    float starLayer1 = stars(starUvBase * 1.5, 0.70, 0.07, 0.022); // Background: Extremely tiny and dense
    float starLayer2 = stars(starUvBase, 0.82, 0.20, 0.032);      // Midground: Small, medium speed
    float starLayer3 = stars(starUvBase * 0.5, 0.92, 0.38, 0.045); // Foreground: Tiny, sparse, faster
    
    float allStars = starLayer1 + starLayer2 + starLayer3;
    
    // Blend stars and nebula
    vec3 finalColor = mix(nebulaColor, vec3(1.0), allStars);

    // 3. Keep the exact same fade-to-edge fog/masking as the original grid
    float distToCenter = distance(vUv, vec2(0.5));
    float fadeProgress = mix(0.25, 0.5, uProgress);
    float alpha = 1.0 - smoothstep(FOG_START * 0.5, fadeProgress, distToCenter);

    gl_FragColor = vec4(finalColor, alpha * uOpacity);
}