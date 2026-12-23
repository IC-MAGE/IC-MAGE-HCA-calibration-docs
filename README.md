# IC-MAGE HCA calibration walkthroughs

Calibrate the IC-MAGE high-cycle accumulation models with in-situ and laboratory test data. The clay
walkthrough uses Cowden till and IC-MAGE-M06-HCA. The sand walkthrough uses Dunkirk sand and
IC-MAGE-M02-HCA.

**[Read the walkthroughs](https://ic-mage.github.io/IC-MAGE-HCA-calibration-docs/)** · [Plotted data and parameter sets](tutorials/) · [Compatibility](compatibility.yml)

| Walkthrough | What you can do |
|---|---|
| [Clay · Cowden till](docs/clay/index.html) | Follow the calibration from the site profile to the high-cycle accumulation parameters, and export the set for IC-MAGE-M06-HCA |
| [Sand · Dunkirk sand](docs/sand/index.html) | Follow the calibration from the site profile to the high-cycle accumulation parameters, including a stage-by-stage calibration, and export the set for IC-MAGE-M02-HCA |

Each figure on the site links to a CSV of the exact data it plots, in `tutorials/<material>/plotted data/`.
The calibrated parameter sets are in `tutorials/<material>/parameters/`, in the input order of the model
manual.

The notebooks, the calculation code and the processed test data are kept in the private
`IC-MAGE-HCA-calibration` repository. The pages are exported from there.

## Licence

[BSD-3-Clause](LICENSE) covers this repository. See [Licence](docs/licences.md) for the scope.

## Maintaining the site

See the [publishing instructions](PUBLISHING.md).
