# Planet map credits

## Source and license

The eight planet maps and Saturn ring map in this directory come from Solar System Scope's official texture page:

- Source: [Solar System Scope — Textures](https://www.solarsystemscope.com/textures/)
- Attribution: Solar System Scope (INOVE)
- License: [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)

The source page describes these as equirectangular planetary maps based on NASA elevation and imagery data, tuned against spacecraft and telescope observations. The files are used here under the source page's attribution license.

## Included files

| Local file | Source download |
| --- | --- |
| `mercury.jpg` | `2k_mercury.jpg` |
| `venus.jpg` | `2k_venus_atmosphere.jpg` |
| `earth.jpg` | `2k_earth_daymap.jpg` |
| `mars.jpg` | `2k_mars.jpg` |
| `jupiter.jpg` | `2k_jupiter.jpg` |
| `saturn.jpg` | `2k_saturn.jpg` |
| `saturn-ring-alpha.png` | `2k_saturn_ring_alpha.png` |
| `uranus.jpg` | `2k_uranus.jpg` |
| `neptune.jpg` | `2k_neptune.jpg` |

Each source file is available from `https://www.solarsystemscope.com/textures/download/<source-file>`.

## Modification history

- 2026-12-11: Downloaded the high-resolution 2K files from the official source page and renamed them for the local `/images/planet-maps/` paths used by the expedition scene.
- 2026-12-11: Added the Saturn ring alpha map and mapped it to the Saturn ring geometry. Image pixels were not edited; the only project-side change is the local filename/path and Three.js UV mapping.
