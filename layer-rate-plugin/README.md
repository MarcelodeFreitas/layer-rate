# LayerRate plugin for Claude Code and OpenCode

Price FDM 3D print jobs from inside Claude Code or OpenCode. Give it the filament grams, print time and job details, and it returns a transparent price and cost breakdown. The pricing math comes from the bundled LayerRate calculator, so nothing else needs to be installed.

## Requirements

- Node.js 20 or newer. The skill runs the bundled calculator with `node`.
- Claude Code 2.1.292 or newer, or OpenCode 2.0.4 or newer.

## Install

**Claude Code** (one line):

```sh
claude plugin install layer-rate --marketplace MarcelodeFreitas/layer-rate
```

When the plugin is enabled, Claude Code asks for your shared shop settings: electricity, labor, failed-job surcharge, markup or margin, tax, material prices per kg and currency. You can also pass them on the line with `--config key=value`, and change them later with `/config`.

**OpenCode** (one line):

```sh
opencode plugin add 'github:MarcelodeFreitas/layer-rate#main::path:layer-rate-plugin'
```

Then set your shop settings once. In `~/.config/opencode/opencode.json`, change the entry that `plugin add` wrote so it looks like this:

```json
{
  "plugins": [
    {
      "package": "github:MarcelodeFreitas/layer-rate#main::path:layer-rate-plugin",
      "options": {
        "electricity_cost_per_kwh": 0.2,
        "labor_cost_per_hour": 10,
        "fail_ratio_percent": 10,
        "pricing_mode": "markup",
        "pricing_percent": 100,
        "tax_percent": 23,
        "material_costs_per_kg": "PLA=20, PETG=22",
        "currency": "EUR"
      }
    }
  ]
}
```

Use the same package string that `plugin add` wrote. The optional `dataDir` option sets where `printers.json` and `presets.json` are kept; the default is `~/.config/opencode/layer-rate`. The skill appears as `layer-rate-quote`.

If `plugin add` fails on Windows, install the package into a folder and point OpenCode at it:

```sh
npm install --prefix "$HOME/.config/opencode/layer-rate-pkg" "github:MarcelodeFreitas/layer-rate#main::path:layer-rate-plugin"
```

Then put the absolute path `C:/Users/<you>/.config/opencode/layer-rate-pkg/node_modules/layer-rate-plugin` in `plugins`. `~` is not expanded there.

### Local development

From a local copy of this folder:

```sh
claude plugin marketplace add /path/to/layer-rate-plugin
claude plugin install layer-rate@layer-rate-local
```

## Printers

Each printer has its own profile: purchase price, power, lifetime, hours per day and maintenance reserve. The skill keeps the profiles in the plugin's data folder, and it asks you for them the first time, so one shop can quote on several machines. Ask it to add a printer, or to compare a job across your printers.

`examples/printers.example.json` shows the profile format.

## Use

Ask in plain language, for example "price a 45 g PETG print that takes 3h20", or run `/layer-rate:quote`. Claude asks for anything missing, such as quantity or setup time, and never guesses shop values.

Save a job you repeat as a preset (printer, materials, times, component cost, fees) and call it by name next time, such as "the usual keychain". Presets live in the plugin data folder with the printers.

For what-if questions, ask in plain language: "what if the markup were 200", or "what margin do I get if I charge 8 euros". The calculator's `solve` command finds the markup and margin for a target price.

## Updating the calculator

The calculator is committed as `cli/layer-rate.mjs`. After changing the engine, run `npm run build` at the repository root so the bundle is rebuilt (it ends with `npm run bundle -w layer-rate-plugin`). Then bump `version` in both `.claude-plugin/plugin.json` and `package.json`.
