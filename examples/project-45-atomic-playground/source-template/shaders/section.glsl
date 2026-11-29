// Display and measurement use exactly the same world-space test.
#if LAB_CHECKPOINT >= 7
// [snippet atlas-section]
bool inSection(float coordinate, float offset, float halfWidth) {
    if (halfWidth < 0.0)
        return coordinate <= offset;
    return abs(coordinate - offset) <= halfWidth;
}
// [/snippet atlas-section]
#endif
