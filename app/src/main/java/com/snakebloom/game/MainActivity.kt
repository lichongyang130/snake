package com.snakebloom.game

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.snakebloom.game.ui.AppRoot
import com.snakebloom.game.ui.theme.SnakeBloomTheme

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        // 系统级冷启动闪屏（AndroidX SplashScreen，兼容 API 24+）
        installSplashScreen()
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            SnakeBloomTheme {
                AppRoot()
            }
        }
    }
}
