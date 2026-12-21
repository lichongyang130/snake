package com.snakebloom.game.data

import android.content.Context

/**
 * 玩家存档（MVP 阶段用 SharedPreferences，后续可平滑替换为 DataStore / Room / 服务端）。
 */
class PlayerRepository(context: Context) {

    private val prefs = context.applicationContext
        .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    var name: String
        get() = prefs.getString(KEY_NAME, DEFAULT_NAME) ?: DEFAULT_NAME
        set(value) = prefs.edit().putString(KEY_NAME, value).apply()

    var level: Int
        get() = prefs.getInt(KEY_LEVEL, DEFAULT_LEVEL)
        set(value) = prefs.edit().putInt(KEY_LEVEL, value.coerceAtLeast(1)).apply()

    /** 当前等级内的经验进度 0f..1f */
    var exp: Float
        get() = prefs.getFloat(KEY_EXP, DEFAULT_EXP)
        set(value) = prefs.edit().putFloat(KEY_EXP, value.coerceIn(0f, 1f)).apply()

    var coins: Int
        get() = prefs.getInt(KEY_COINS, DEFAULT_COINS)
        set(value) = prefs.edit().putInt(KEY_COINS, value.coerceAtLeast(0)).apply()

    var soundOn: Boolean
        get() = prefs.getBoolean(KEY_SOUND, true)
        set(value) = prefs.edit().putBoolean(KEY_SOUND, value).apply()

    var hapticsOn: Boolean
        get() = prefs.getBoolean(KEY_HAPTICS, true)
        set(value) = prefs.edit().putBoolean(KEY_HAPTICS, value).apply()

    /** 返回结算后的金币数 */
    fun addCoins(delta: Int): Int {
        val updated = (coins + delta).coerceAtLeast(0)
        coins = updated
        return updated
    }

    private companion object {
        const val PREFS_NAME = "snake_bloom_player"
        const val KEY_NAME = "player_name"
        const val KEY_LEVEL = "player_level"
        const val KEY_EXP = "player_exp"
        const val KEY_COINS = "player_coins"
        const val KEY_SOUND = "setting_sound"
        const val KEY_HAPTICS = "setting_haptics"

        const val DEFAULT_NAME = "Player"
        const val DEFAULT_LEVEL = 3
        const val DEFAULT_EXP = 0.55f
        const val DEFAULT_COINS = 1250
    }
}
