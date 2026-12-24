<div align="center">

# ⚡ HY-BASE SKILLCHECK ⚡

### Hit the zone. Keep your cool.

A smooth circular skillcheck minigame for **FiveM**

<br>

**[Features](#-features)** &nbsp;•&nbsp;
**[Installation](#-installation)** &nbsp;•&nbsp;
**[How to Play](#-how-to-play)** &nbsp;•&nbsp;
**[Usage](#-usage)** &nbsp;•&nbsp;
**[Options](#-options)** &nbsp;•&nbsp;
**[Config](#%EF%B8%8F-configuration)**

</div>

---

## ✨ Features

<table>
<tr>
<td width="33%" align="center" valign="top">
<h3>🎯</h3>
<b>Dynamic Rounds</b><br>
<sub>New zone position and speed after every press</sub>
</td>
<td width="33%" align="center" valign="top">
<h3>🧈</h3>
<b>Smooth Needle</b><br>
<sub>Animated with <code>requestAnimationFrame</code></sub>
</td>
<td width="33%" align="center" valign="top">
<h3>🎚️</h3>
<b>Tunable Difficulty</b><br>
<sub>Speed, zone width, hit tolerance, success and fail limits</sub>
</td>
</tr>
<tr>
<td align="center" valign="top">
<h3>🎬</h3>
<b>Character Actions</b><br>
<sub>Optional animation or scenario, plus position freeze</sub>
</td>
<td align="center" valign="top">
<h3>🔊</h3>
<b>Feedback</b><br>
<sub>Sounds and visual effects on hit and miss</sub>
</td>
<td align="center" valign="top">
<h3>📦</h3>
<b>Standalone</b><br>
<sub>No ESX or QBCore required</sub>
</td>
</tr>
</table>

## 📥 Installation

1. Download the resource and place the folder in `resources`, named `hy_skillcheck`
2. Add this line to your `server.cfg`:

```cfg
ensure hy_skillcheck
```

## 🎮 How to Play

Press <kbd>E</kbd> or <kbd>Space</kbd> while the needle is inside the zone.

| Result | Condition |
|:---:|---|
| ✅ **Win** | Reach `countSuccessMax` hits |
| ❌ **Fail** | Reach `countFailedMax` misses |

> [!TIP]
> Left click also works. Enabling `Config.showCursor` is recommended.

## 🚀 Usage

> [!IMPORTANT]
> All exports are **client-side**.

### Sync

Call it inside a thread or event handler.

```lua
local result = exports['hy_skillcheck']:startGameSync({
    textTitle = 'MINIGAME',
    speedMin = 10,
    speedMax = 14,
    countSuccessMax = 3,
    countFailedMax = 3,
})

if result.status then
    print('Success!')
else
    print(('Failed (hits: %d, misses: %d)'):format(result.countSuccess, result.countFailed))
end
```

### Callback

```lua
exports['hy_skillcheck']:startGame({
    countSuccessMax = 3,
    freezePos = true,
    playScenario = 'WORLD_HUMAN_WELDING',
}, function(status, countSuccess, countFailed)
    print(status, countSuccess, countFailed)
end)
```

<details>
<summary><b>🎬 Use an animation instead of a scenario</b></summary>

<br>

```lua
playAnim = {
    Dict = 'mini@repair',
    Name = 'fixing_a_ped',
}
```

If both `playScenario` and `playAnim` are set, `playScenario` is used.

</details>

## 🧩 Options

### Gameplay

| Option | Type | Default | Description |
|---|:---:|:---:|---|
| `speedMin` | number | `10` | Minimum speed (1 unit = 14°/s) |
| `speedMax` | number | `speedMin` | Maximum speed |
| `countSuccessMax` | number | `5` | Hits needed to win |
| `countFailedMax` | number | `5` | Misses that end the game |
| `zoneWidth` | number | `Config.defaultZoneWidth` | Zone size in degrees (14–90) |
| `hitTolerance` | number | `Config.hitTolerance` | Edge grace in degrees |

### Interface

| Option | Type | Default | Description |
|---|:---:|:---:|---|
| `textTitle` | string | `'HY-BASE'` | Title in the center of the wheel |
| `textHelp` | string | `Config.textHelp` | Hint below the key |
| `layOut` | string | `'bottom'` | `'bottom'`, `'top'` or `'center'` |

### Character

| Option | Type | Default | Description |
|---|:---:|:---:|---|
| `freezePos` | boolean | `false` | Freeze the player in place |
| `playScenario` | string | — | Scenario name |
| `playAnim` | table | — | `{ Dict = '...', Name = '...' }` |

> [!NOTE]
> Starting a game while one is already running immediately returns a failed result with zero hits and misses.

## ⚙️ Configuration

Edit `config.lua`:

| Key | Default | Description |
|---|:---:|---|
| `isStartGameDelay` | `700` | Delay before input is accepted (ms) |
| `keyPress` | `69` | Key code (69 = E). Letters or numbers recommended |
| `textHelp` | `'PRESS [ E ] IN LINE'` | Hint text (update it if you change the key) |
| `defaultZoneWidth` | `30` | Default zone size in degrees |
| `hitTolerance` | `1.5` | Edge grace in degrees |
| `showCursor` | `false` | Show the mouse cursor during the game |

## 📁 Structure

```
hy_skillcheck/
├── fxmanifest.lua
├── config.lua
├── client/
│   └── main.lua
└── html/
    ├── index.html
    ├── wheel.css
    ├── wheel.js
    └── sounds/
```

---

<div align="center">

Made with 💚 by **HY-BASE**

⭐ **Star this repo if you find it useful!**

</div>
