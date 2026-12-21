package com.snakebloom.game.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val BloomColorScheme = lightColorScheme(
    primary = BloomColors.LeafDark,
    onPrimary = Color.White,
    primaryContainer = BloomColors.LeafLight,
    onPrimaryContainer = BloomColors.Cocoa,
    secondary = BloomColors.Grape,
    onSecondary = Color.White,
    background = BloomColors.Cream,
    onBackground = BloomColors.Cocoa,
    surface = BloomColors.Cream,
    onSurface = BloomColors.Cocoa,
    surfaceVariant = BloomColors.CreamDeep,
    onSurfaceVariant = BloomColors.CocoaSoft,
    outline = BloomColors.CreamShadow
)

@Composable
fun SnakeBloomTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = BloomColorScheme,
        typography = BloomTypography,
        content = content
    )
}
