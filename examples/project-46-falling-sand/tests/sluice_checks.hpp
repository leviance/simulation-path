#pragma once

#include "commands.hpp"
#include "sluice.hpp"

namespace verification {

// Independent rectangle on the small 128 x 80 fixture: actual cell coordinates,
// not a call to the HUD's coordinate conversion or to its counter.
inline unsigned basinOnSmallGrid(const sand::Grid& grid) {
    unsigned water = 0;
    for (int y = 56; y < 80; ++y) {
        for (int x = 76; x < 128; ++x) {
            if (grid.at(x, y) == sand::Cell::Water) {
                ++water;
            }
        }
    }
    return water;
}

template <typename Check>
void checkSluiceWorkshop(Check check) {
    using sand::Cell;
    sand::Grid original = sand::makeWorkshopScene();
    check(original.at(165, 54) == Cell::Empty && original.at(166, 57) == Cell::Wall, "there is only a straight gate, not an overhead bar");
    check(original.at(200, 140) == Cell::Wall && original.at(230, 180) == Cell::Wall &&
        original.at(275, 220) == Cell::Wall && original.at(330, 272) == Cell::Wall, "flat treads lead from the reservoir to the basin");
    sand::Grid edited = original;
    sand::Workshop controls;
    // The learner can already have replaced two gate cells and built a wall elsewhere.
    check(edited.at(164, 80) == Cell::Wall && edited.at(165, 80) == Cell::Wall, "gate fixture starts in the removable panel");
    edited.set(164, 80, Cell::Sand);
    edited.set(165, 80, Cell::Water);
    edited.set(260, 60, Cell::Wall);
    const auto counts = sand::countMaterials(edited);
    sand::applyAction(sand::Action::OpenGate, edited, controls);
    const auto released = sand::countMaterials(edited);
    check(controls.gateOpen && controls.paused && edited.tick == 0, "opening a gate is an edit, not a simulation tick");
    check(edited.at(166, 80) == Cell::Empty && edited.at(166, 150) == Cell::Wall, "release removes the panel and leaves the sill");
    check(edited.at(164, 80) == Cell::Sand && edited.at(165, 80) == Cell::Water && edited.at(260, 60) == Cell::Wall, "release preserves hand-painted material and unrelated walls");
    check(released[1] < counts[1] && released[2] == counts[2] && released[3] == counts[3], "only Wall becomes Empty on release");
    // Once opened, G must not erase a new dam the learner paints in the opening.
    edited.set(166, 80, Cell::Wall);
    const auto afterPainting = edited.cells;
    sand::applyAction(sand::Action::OpenGate, edited, controls);
    check(edited.cells == afterPainting, "a second release does not remove a learner's replacement wall");
    sand::applyAction(sand::Action::Reset, edited, controls);
    check(!controls.gateOpen && edited.cells == original.cells, "reset restores the original closed gate");

    sand::Grid closed = sand::makeWorkshopScene(0, 46, 128, 80);
    sand::Grid open = closed;
    const auto initial = sand::countMaterials(closed);
    const auto initialBasin = basinOnSmallGrid(closed);
    check(initial[2] > 0 && initial[3] > 0 && initialBasin == 0, "the experiment starts with both materials and a dry downstream basin");
    sand::openSluiceGate(open);
    const auto openCounts = sand::countMaterials(open);
    // [snippet sluice-controlled-trial]
    for (int tick = 0; tick < 160; ++tick) {
        sand::stepGrid(closed);
        sand::stepGrid(open);
    }
    check(basinOnSmallGrid(closed) == 0, "water stays upstream when the gate remains closed");
    check(basinOnSmallGrid(open) > 0, "released water actually reaches the receiving basin");
    // [/snippet sluice-controlled-trial]
    check(sand::waterInReceivingBasin(open) == basinOnSmallGrid(open), "the basin readout counts actual cells");
    check(sand::countMaterials(closed) == initial && sand::countMaterials(open) == openCounts, "both worlds conserve sand, water and walls during simulation");

    sand::Grid other = sand::makeWorkshopScene(1);
    controls.preset = 1;
    const auto unrelated = other.cells;
    sand::applyAction(sand::Action::OpenGate, other, controls);
    check(!controls.gateOpen && other.cells == unrelated, "G cannot cut a hole in another preset");
}

} // namespace verification
