local isGameActive = false
local finishCallback = nil

local function requestAnimDict(dict, cb)
    if not HasAnimDictLoaded(dict) then
        RequestAnimDict(dict)
        local start = GetGameTimer()
        while not HasAnimDictLoaded(dict) and (GetGameTimer() - start) <= 10000 do
            Wait(10)
        end
    end
    if cb then cb() end
end

local function playAnim(ped, dict, name)
    requestAnimDict(dict, function()
        TaskPlayAnim(ped, dict, name, 8.0, 8.0, -1, 33, 0, false, false, false)
    end)
end

local function sendConfigSetup()
    SendNUIMessage({
        type = 'SETUP',
        keyPress = Config.keyPress or 69,
        textHelp = Config.textHelp or '',
        isStartGameDelay = Config.isStartGameDelay or 700,
        defaultZoneWidth = Config.defaultZoneWidth or 30,
        hitTolerance = Config.hitTolerance or 1.5,
    })
end

CreateThread(function()
    Wait(500)
    sendConfigSetup()
end)

local function startGame(opts, cb)
    if isGameActive or type(opts) ~= 'table' then
        if cb then cb({ status = false, countSuccess = 0, countFailed = 0 }) end
        return
    end

    isGameActive = true
    local ped = PlayerPedId()
    local shouldFreeze = opts.freezePos == true
    local hasScenario = type(opts.playScenario) == 'string' and opts.playScenario ~= ''
    local hasAnim = type(opts.playAnim) == 'table'
        and type(opts.playAnim.Dict) == 'string' and opts.playAnim.Dict ~= ''
        and type(opts.playAnim.Name) == 'string' and opts.playAnim.Name ~= ''

    if shouldFreeze then
        CreateThread(function()
            while isGameActive and not IsEntityDead(ped) do
                FreezeEntityPosition(ped, true)
                Wait(100)
            end
            FreezeEntityPosition(ped, false)
        end)
    end

    if hasScenario then
        TaskStartScenarioInPlace(ped, opts.playScenario, 0, true)
    elseif hasAnim then
        playAnim(ped, opts.playAnim.Dict, opts.playAnim.Name)
    end

    finishCallback = function(result)
        finishCallback = nil
        isGameActive = false
        if shouldFreeze then FreezeEntityPosition(ped, false) end
        if hasAnim or hasScenario then ClearPedTasks(ped) end
        if cb then cb(result or { status = false, countSuccess = 0, countFailed = 0 }) end
    end

    local speedMin = tonumber(opts.speedMin) or 10
    local speedMax = tonumber(opts.speedMax) or speedMin

    SendNUIMessage({
        type = 'GAME_SETUP',
        IS_START = true,
        SETUP = {
            textTitle = opts.textTitle or 'HY-BASE',
            textHelp = opts.textHelp or Config.textHelp or '',
            speedMin = speedMin,
            speedMax = speedMax,
            countSuccessMax = tonumber(opts.countSuccessMax) or 5,
            countFailedMax = tonumber(opts.countFailedMax) or 5,
            zoneWidth = tonumber(opts.zoneWidth) or Config.defaultZoneWidth or 30,
            hitTolerance = tonumber(opts.hitTolerance) or Config.hitTolerance or 1.5,
            layOut = opts.layOut or 'bottom',
        }
    })

    SetNuiFocus(true, Config.showCursor == true)
end

RegisterNUICallback('OnFinsh_Receive', function(data, cb)
    SetNuiFocus(false, false)
    if finishCallback then
        finishCallback(data)
    end
    cb('ok')
end)

exports('startGame', function(opts, cb)
    startGame(opts, function(res)
        if cb then
            cb(res.status, res.countSuccess, res.countFailed)
        end
    end)
end)

exports('startGameSync', function(opts)
    local done = false
    local result = { status = false, countSuccess = 0, countFailed = 0 }

    startGame(opts, function(res)
        result = res
        done = true
    end)

    while not done do
        Wait(10)
    end

    return result
end)
