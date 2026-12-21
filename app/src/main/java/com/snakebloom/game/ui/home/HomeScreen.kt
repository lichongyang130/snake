package com.snakebloom.game.ui.home

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.snakebloom.game.BuildConfig
import com.snakebloom.game.R
import com.snakebloom.game.data.PlayerRepository
import com.snakebloom.game.ui.components.PressableImage
import com.snakebloom.game.ui.theme.BloomColors
import kotlinx.coroutines.launch

/**
 * 主界面（= 用户所说的「启动页」画面）：
 * 背景温室 → 顶部 HUD → 标题 Logo → 角色 + 叶子 PLAY → 每日挑战 / 设置。
 *
 * 1:1 还原的关键：所有美术都来自拆层透明图，位置按屏幕宽度的比例摆放，
 * 因此 6.1" / 6.7" / 折叠屏都能保持同一构图（不会像整张截图那样被裁切）。
 */
@Composable
fun HomeScreen(onPlay: () -> Unit) {
    val context = LocalContext.current
    val repo = remember(context) { PlayerRepository(context) }

    var coins by remember { mutableIntStateOf(repo.coins) }
    var showSettings by remember { mutableStateOf(false) }
    var showCoinDialog by remember { mutableStateOf(false) }

    val snackbarHostState = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val dailySoon = stringResource(R.string.home_daily_soon)
    val addCoinsSoon = stringResource(R.string.home_add_coins_soon)

    // ---------- 入场动画（错峰弹入） ----------
    var entered by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { entered = true }

    val logoScale by animateFloatAsState(
        targetValue = if (entered) 1f else 0.74f,
        animationSpec = spring(dampingRatio = 0.5f, stiffness = Spring.StiffnessMediumLow),
        label = "logoScale"
    )
    val logoAlpha by animateFloatAsState(
        targetValue = if (entered) 1f else 0f,
        animationSpec = tween(520, easing = FastOutSlowInEasing),
        label = "logoAlpha"
    )
    val mascotLift by animateFloatAsState(
        targetValue = if (entered) 0f else 46f,
        animationSpec = spring(dampingRatio = 0.42f, stiffness = Spring.StiffnessLow),
        label = "mascotLift"
    )
    val leafPop by animateFloatAsState(
        targetValue = if (entered) 1f else 0.8f,
        animationSpec = spring(dampingRatio = 0.42f, stiffness = Spring.StiffnessMediumLow),
        label = "leafPop"
    )
    val bottomRise by animateFloatAsState(
        targetValue = if (entered) 0f else 34f,
        animationSpec = tween(560, delayMillis = 150, easing = FastOutSlowInEasing),
        label = "bottomRise"
    )
    val bottomAlpha by animateFloatAsState(
        targetValue = if (entered) 1f else 0f,
        animationSpec = tween(480, delayMillis = 150),
        label = "bottomAlpha"
    )

    // ---------- 待机呼吸 / 漂浮 ----------
    val idle = rememberInfiniteTransition(label = "homeIdle")
    val breathe by idle.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(2200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "breathe"
    )
    val bob by idle.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(3100, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bob"
    )

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(BloomColors.Cream)
    ) {
        // 背景：ContentScale.Crop 保证任何比例都铺满（1058x1935 的竖版温室）
        Image(
            painter = painterResource(R.drawable.bg_home),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(horizontal = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(Modifier.height(4.dp))

            HomeTopBar(
                name = repo.name,
                level = repo.level,
                exp = repo.exp,
                coins = coins,
                onAddCoins = { showCoinDialog = true }
            )

            Spacer(Modifier.height(2.dp))

            // 标题 Logo
            Image(
                painter = painterResource(R.drawable.logo_home),
                contentDescription = stringResource(R.string.cd_logo),
                contentScale = ContentScale.Fit,
                modifier = Modifier
                    .fillMaxWidth(0.76f)
                    .offset(y = (-5f * bob).dp)
                    .graphicsLayer {
                        scaleX = logoScale
                        scaleY = logoScale
                        alpha = logoAlpha
                    }
            )

            // 中部：角色 + 叶子 PLAY（角色在叶子后面）
            BoxWithConstraints(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                val availW = maxWidth
                val availH = maxHeight

                // 叶子原始比例 1000 : 402
                val leafW = minOf(availW * 0.96f, availH * 0.66f / 0.402f)
                val leafH = leafW * 0.402f
                val mascotW = leafW * 0.44f
                val mascotH = mascotW * (760f / 750f)

                Box(
                    modifier = Modifier
                        .width(leafW)
                        .height(leafH)
                        .offset(y = availH * 0.06f),
                    contentAlignment = Alignment.Center
                ) {
                    // 角色：底部藏在叶子后面
                    Image(
                        painter = painterResource(R.drawable.mascot_home),
                        contentDescription = stringResource(R.string.cd_mascot),
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .align(Alignment.TopStart)
                            .offset(
                                x = leafW * 0.02f,
                                y = leafH * 0.58f - mascotH - mascotLift.dp
                            )
                            .width(mascotW)
                            .graphicsLayer {
                                val s = 1f + breathe * 0.03f
                                scaleX = s
                                scaleY = s
                                rotationZ = -2f + breathe * 1.5f
                            }
                    )

                    // 叶子 PLAY 按钮
                    PressableImage(
                        resId = R.drawable.btn_play,
                        contentDescription = stringResource(R.string.cd_play),
                        modifier = Modifier
                            .fillMaxSize()
                            .offset(y = (-3f * bob).dp)
                            .graphicsLayer {
                                scaleX = leafPop
                                scaleY = leafPop
                                rotationZ = -1.2f
                            },
                        pressedScale = 0.94f,
                        onClick = onPlay
                    )
                }
            }

            // 底部两个次级入口
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(62.dp)
                    .graphicsLayer {
                        alpha = bottomAlpha
                        translationY = bottomRise * 3f
                    },
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                PressableImage(
                    resId = R.drawable.btn_daily,
                    contentDescription = stringResource(R.string.cd_daily),
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                    onClick = {
                        scope.launch { snackbarHostState.showSnackbar(dailySoon) }
                    }
                )
                PressableImage(
                    resId = R.drawable.btn_settings,
                    contentDescription = stringResource(R.string.cd_settings),
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                    onClick = { showSettings = true }
                )
            }

            Spacer(Modifier.height(10.dp))
        }

        SnackbarHost(
            hostState = snackbarHostState,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .windowInsetsPadding(WindowInsets.safeDrawing)
                .padding(start = 16.dp, end = 16.dp, bottom = 92.dp)
        )
    }

    if (showSettings) {
        SettingsDialog(
            soundOn = repo.soundOn,
            hapticsOn = repo.hapticsOn,
            onSoundChange = { repo.soundOn = it },
            onHapticsChange = { repo.hapticsOn = it },
            onDismiss = { showSettings = false }
        )
    }

    if (showCoinDialog) {
        AlertDialog(
            onDismissRequest = { showCoinDialog = false },
            containerColor = BloomColors.Cream,
            title = {
                Text(
                    text = stringResource(R.string.cd_add_coins),
                    style = MaterialTheme.typography.titleLarge,
                    color = BloomColors.Cocoa
                )
            },
            text = {
                Text(
                    text = addCoinsSoon,
                    style = MaterialTheme.typography.bodyMedium,
                    color = BloomColors.CocoaSoft
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    coins = repo.addCoins(100)
                    showCoinDialog = false
                }) {
                    Text("+100", color = BloomColors.LeafDark)
                }
            },
            dismissButton = {
                TextButton(onClick = { showCoinDialog = false }) {
                    Text(stringResource(R.string.settings_close), color = BloomColors.CocoaSoft)
                }
            }
        )
    }
}

@Composable
private fun SettingsDialog(
    soundOn: Boolean,
    hapticsOn: Boolean,
    onSoundChange: (Boolean) -> Unit,
    onHapticsChange: (Boolean) -> Unit,
    onDismiss: () -> Unit
) {
    var sound by remember { mutableStateOf(soundOn) }
    var haptics by remember { mutableStateOf(hapticsOn) }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = BloomColors.Cream,
        shape = RoundedCornerShape(26.dp),
        title = {
            Text(
                text = stringResource(R.string.settings_title),
                style = MaterialTheme.typography.titleLarge,
                color = BloomColors.Cocoa
            )
        },
        text = {
            Column(Modifier.fillMaxWidth()) {
                SwitchRow(
                    label = stringResource(R.string.settings_sound),
                    checked = sound,
                    onCheckedChange = {
                        sound = it
                        onSoundChange(it)
                    }
                )
                SwitchRow(
                    label = stringResource(R.string.settings_haptics),
                    checked = haptics,
                    onCheckedChange = {
                        haptics = it
                        onHapticsChange(it)
                    }
                )
                Spacer(Modifier.height(10.dp))
                Text(
                    text = stringResource(R.string.settings_version, BuildConfig.VERSION_NAME),
                    style = MaterialTheme.typography.labelSmall,
                    color = BloomColors.CocoaSoft,
                    textAlign = TextAlign.Start
                )
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(stringResource(R.string.settings_close), color = BloomColors.LeafDark)
            }
        }
    )
}

@Composable
private fun SwitchRow(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodyLarge,
            color = BloomColors.Cocoa,
            modifier = Modifier.weight(1f)
        )
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = Color.White,
                checkedTrackColor = BloomColors.LeafGreen,
                uncheckedThumbColor = Color.White,
                uncheckedTrackColor = BloomColors.CreamShadow
            )
        )
    }
}
