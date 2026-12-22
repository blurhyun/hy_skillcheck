# <div align="center">

# 

# \# ⚡ HY-BASE SKILLCHECK ⚡

# 

# \*\*Hit the zone. Keep your cool.\*\*<br>

# A smooth circular skillcheck minigame for FiveM.

# 

# !\[FiveM](https://img.shields.io/badge/FiveM-Resource-F40552?style=for-the-badge\&logo=fivem\&logoColor=white)

# !\[Lua](https://img.shields.io/badge/Lua-5.4-2C2D72?style=for-the-badge\&logo=lua\&logoColor=white)

# !\[Standalone](https://img.shields.io/badge/Framework-Standalone-00F0B5?style=for-the-badge)

# !\[Version](https://img.shields.io/badge/Version-1.0.0-38BDF8?style=for-the-badge)

# 

# <img src="preview.png" alt="HY-BASE Skillcheck in game" width="480">

# 

# \[Features](#-features) • \[Installation](#-installation) • \[Usage](#-usage) • \[Options](#-options) • \[Config](#%EF%B8%8F-configuration)

# 

# </div>

# 

# \---

# 

# \## ✨ Features

# 

# | | |

# |---|---|

# | 🎯 \*\*Dynamic rounds\*\* | New zone position and speed after every press |

# | 🧈 \*\*Smooth needle\*\* | Animated with `requestAnimationFrame` |

# | 🎚️ \*\*Tunable difficulty\*\* | Speed, zone width, hit tolerance, success and fail limits |

# | 🎬 \*\*Character actions\*\* | Optional animation or scenario, plus position freeze |

# | 🔊 \*\*Feedback\*\* | Sounds and visual effects on hit and miss |

# | 📦 \*\*Standalone\*\* | No ESX or QBCore required |

# 

# \## 📥 Installation

# 

# 1\. Download and place the folder in `resources`, named `hy\_skillcheck`

# 2\. Add this to your `server.cfg`:

# 

# ```cfg

# ensure hy\_skillcheck

# ```

# 

# \## 🎮 How to Play

# 

# Press <kbd>E</kbd> or <kbd>Space</kbd> while the needle is inside the zone. Left click also works (enabling `Config.showCursor` is recommended).

# 

# \- ✅ Reach `countSuccessMax` hits to \*\*win\*\*

# \- ❌ Reach `countFailedMax` misses to \*\*fail\*\*

# 

# \## 🚀 Usage

# 

# All exports are \*\*client-side\*\*.

# 

# \### Sync

# 

# Call it inside a thread or event handler.

# 

# ```lua

# local result = exports\['hy\_skillcheck']:startGameSync({

# &#x20;   textTitle = 'MINIGAME',

# &#x20;   speedMin = 10,

# &#x20;   speedMax = 14,

# &#x20;   countSuccessMax = 3,

# &#x20;   countFailedMax = 3,

# })

# 

# if result.status then

# &#x20;   print('Success!')

# else

# &#x20;   print(('Failed (hits: %d, misses: %d)'):format(result.countSuccess, result.countFailed))

# end

# ```

# 

# \### Callback

# 

# ```lua

# exports\['hy\_skillcheck']:startGame({

# &#x20;   countSuccessMax = 3,

# &#x20;   freezePos = true,

# &#x20;   playScenario = 'WORLD\_HUMAN\_WELDING',

# }, function(status, countSuccess, countFailed)

# &#x20;   print(status, countSuccess, countFailed)

# end)

# ```

# 

# <details>

# <summary><b>🎬 Use an animation instead of a scenario</b></summary>

# 

# <br>

# 

# ```lua

# playAnim = {

# &#x20;   Dict = 'mini@repair',

# &#x20;   Name = 'fixing\_a\_ped',

# }

# ```

# 

# If both `playScenario` and `playAnim` are set, `playScenario` is used.

# 

# </details>

# 

# \## 🧩 Options

# 

# | Option | Type | Default | Description |

# |---|---|---|---|

# | `textTitle` | string | `'HY-BASE'` | Title in the center of the wheel |

# | `textHelp` | string | `Config.textHelp` | Hint below the key |

# | `speedMin` | number | `10` | Minimum speed (1 unit = 14°/s) |

# | `speedMax` | number | `speedMin` | Maximum speed |

# | `countSuccessMax` | number | `5` | Hits needed to win |

# | `countFailedMax` | number | `5` | Misses that end the game |

# | `zoneWidth` | number | `Config.defaultZoneWidth` | Zone size in degrees (14–90) |

# | `hitTolerance` | number | `Config.hitTolerance` | Edge grace in degrees |

# | `layOut` | string | `'bottom'` | `'bottom'`, `'top'` or `'center'` |

# | `freezePos` | boolean | `false` | Freeze the player in place |

# | `playScenario` | string | - | Scenario name |

# | `playAnim` | table | - | `{ Dict = '...', Name = '...' }` |

# 

# > \[!NOTE]

# > Starting a game while one is already running immediately returns a failed result with zero hits and misses.

# 

# \## ⚙️ Configuration

# 

# Edit `config.lua`:

# 

# | Key | Default | Description |

# |---|---|---|

# | `isStartGameDelay` | `700` | Delay before input is accepted (ms) |

# | `keyPress` | `69` | Key code (69 = E). Letters or numbers recommended |

# | `textHelp` | `'PRESS \[ E ] IN LINE'` | Hint text (update it if you change the key) |

# | `defaultZoneWidth` | `30` | Default zone size in degrees |

# | `hitTolerance` | `1.5` | Edge grace in degrees |

# | `showCursor` | `false` | Show the mouse cursor during the game |

# 

# \## 📁 Structure

# 

# ```

# hy\_skillcheck/

# ├── fxmanifest.lua

# ├── config.lua

# ├── client/

# │   └── main.lua

# └── html/

# &#x20;   ├── index.html

# &#x20;   ├── wheel.css

# &#x20;   ├── wheel.js

# &#x20;   └── sounds/

# ```

# 

# \---

# 

# <div align="center">

# 

# Made with 💚 by \*\*HY-BASE\*\*

# 

# ⭐ Star this repo if you find it useful!

# 

# </div>

