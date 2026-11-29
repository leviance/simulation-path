#pragma once
#include <array>
#include <istream>
#include <map>
#include <optional>
#include <sstream>
#include <string>
#include <vector>

namespace ship {
using Color = std::array<float, 3>;

// The geometry loader ignores OBJ material records. Match each original f line
// to its usemtl without changing its winding, indices or triangulation.
inline std::vector<std::optional<Color>> readFaceColors(std::istream& obj) {
    std::map<std::string, Color> palette;
    std::vector<std::optional<Color>> faces;
    std::optional<Color> current;
    std::size_t faceCount = 0;
    std::string line;
    while (std::getline(obj, line)) {
        std::istringstream record(line);
        std::string word, name;
        record >> word;
        if (word == "#") {
            std::string marker;
            int r{}, g{}, b{};
            if (record >> marker >> name >> r >> g >> b && marker == "palette" &&
                r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255) {
                palette[name] = {r / 255.0F, g / 255.0F, b / 255.0F};
            }
        } else if (word == "usemtl") {
            record >> name;
            const auto found = palette.find(name);
            current.reset();
            if (found != palette.end()) current = found->second;
        } else if (word == "f") {
            ++faceCount;
            if (current || !faces.empty()) {
                faces.resize(faceCount + 1);
                faces[faceCount] = current;
            }
        }
    }
    return faces;
}
} // namespace ship
