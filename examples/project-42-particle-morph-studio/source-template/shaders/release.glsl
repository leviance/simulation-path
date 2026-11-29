// Cùng một thời điểm rời mặt cho vị trí (compute) và màu (vertex).
uint hashId(uint value) {
    value ^= value >> 16u;
    value *= 0x7feb352du;
    value ^= value >> 15u;
    value *= 0x846ca68bu;
    return value ^ (value >> 16u);
}
float flowRandom(uint id, uint salt) {
    return float(hashId(id ^ salt) >> 8u) / 16777216.0;
}
float flowPhase(float t, uint id, vec3 sourcePoint) {
    float side = clamp(0.5 + 0.40 * (0.74 * sourcePoint.x + 0.67 * sourcePoint.z), 0.0, 1.0);
    float delay = 0.76 * (0.73 * side + 0.27 * flowRandom(id, 0x68bc21ebu));
    return clamp((t - delay) / 0.24, 0.0, 1.0);
}
