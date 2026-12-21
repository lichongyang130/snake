package com.snakebloom.game.ui

import androidx.compose.runtime.Composable
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.snakebloom.game.ui.game.GameStubScreen
import com.snakebloom.game.ui.home.HomeScreen
import com.snakebloom.game.ui.splash.BrandSplashScreen

object Routes {
    const val SPLASH = "splash"
    const val HOME = "home"
    const val PLAY = "play"
}

@Composable
fun AppRoot() {
    val navController = rememberNavController()

    NavHost(
        navController = navController,
        startDestination = Routes.SPLASH
    ) {
        composable(Routes.SPLASH) {
            BrandSplashScreen(
                onFinished = {
                    navController.navigate(Routes.HOME) {
                        popUpTo(Routes.SPLASH) { inclusive = true }
                        launchSingleTop = true
                    }
                }
            )
        }
        composable(Routes.HOME) {
            HomeScreen(
                onPlay = {
                    navController.navigate(Routes.PLAY) { launchSingleTop = true }
                }
            )
        }
        composable(Routes.PLAY) {
            GameStubScreen(onBack = { navController.popBackStack() })
        }
    }
}
