# godot-check-e2e

End-to-end tests of [youichi-uda/godot-check](https://github.com/youichi-uda/godot-check) on GitHub's runners (ubuntu-latest, windows-latest). Private; nothing here is for users.

`.github/workflows/e2e.yml` runs on every push and by hand (Actions > e2e > Run workflow):

| Job | What |
|---|---|
| `check` | the Action, `uses: youichi-uda/godot-check@main`, on the samples below; after each run `verify.mjs` checks the JSON report against what it should have found |
| `suite` | the godot-check repository's own tests, `node test/ci_check.mjs godot` |
| `gdunit4` | gdUnit4's own Action on `projects/gdunit`, as godot-check's README recommends next to it |

Samples (`projects/`):

| Project | | Expected |
|---|---|---|
| `broken` | one problem on purpose for each of the 10 checks: `art/missing.png` (broken reference), two scenes with one UID, `res://art/hero.png` for `Art/Hero.png`, a parse error, unused variable and parameter, a password and a missing file in `export_presets.cfg`, two scenes that include each other, a scene of 31 nodes (`max_nodes=20`), an unused file, a GUT test that fails | the step fails with every finding |
| `broken` with `config: res://godot-check-off.cfg` | every check `"off"` | the step passes |
| `sound` | a clean project with a passing GUT test | the step passes, no errors or warnings |
| `gdunit` | a gdUnit4 test | godot-check passes and points to gdUnit4-action; gdUnit4-action passes |

Third-party code, unchanged, from the official GitHub releases (MIT; their licenses are in their folders):

- GUT 9.7.1, https://github.com/bitwes/Gut/releases/tag/v9.7.1, in `projects/broken/addons/gut` and `projects/sound/addons/gut`
- gdUnit4 6.2.3, https://github.com/MikeSchulze/gdUnit4/releases/tag/v6.2.3, in `projects/gdunit/addons/gdUnit4`

Locally: `GODOT=<godot> bash <godot-check>/run.sh projects/broken --json=r.json; node verify.mjs broken r.json failure`.
