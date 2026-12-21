package com.snakebloom.game.ui.home

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.snakebloom.game.R
import com.snakebloom.game.ui.theme.BloomColors
import java.util.Locale

/**
 * 顶部 HUD：左侧玩家卡（头像 / 昵称 / 等级进度），右侧金币卡（金币 / 加号）。
 * 对应设计稿左上、右上两块奶白胶囊。
 */
@Composable
fun HomeTopBar(
    name: String,
    level: Int,
    exp: Float,
    coins: Int,
    onAddCoins: () -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        PlayerCard(
            name = name,
            level = level,
            exp = exp,
            modifier = Modifier.weight(1f)
        )
        Spacer(Modifier.width(8.dp))
        CoinCard(coins = coins, onAddCoins = onAddCoins)
    }
}

@Composable
fun PlayerCard(
    name: String,
    level: Int,
    exp: Float,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .height(54.dp)
            .clip(RoundedCornerShape(percent = 50))
            .background(BloomColors.Cream)
            .border(2.dp, Color.White, RoundedCornerShape(percent = 50))
            .padding(start = 4.dp, end = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Image(
            painter = painterResource(R.drawable.ic_avatar_bloom),
            contentDescription = stringResource(R.string.cd_avatar),
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .size(46.dp)
                .clip(CircleShape)
                .border(2.dp, Color.White, CircleShape)
        )
        Spacer(Modifier.width(8.dp))
        Column(Modifier.weight(1f)) {
            Text(
                text = name,
                style = MaterialTheme.typography.titleMedium,
                color = BloomColors.Cocoa,
                maxLines = 1
            )
            Spacer(Modifier.height(3.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(percent = 50))
                        .background(BloomColors.LeafGreen)
                        .padding(horizontal = 6.dp, vertical = 1.dp)
                ) {
                    Text(
                        text = stringResource(R.string.home_level_short, level),
                        style = MaterialTheme.typography.labelSmall,
                        color = Color.White
                    )
                }
                Spacer(Modifier.width(5.dp))
                LevelBar(exp = exp, modifier = Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun LevelBar(exp: Float, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .height(9.dp)
            .clip(RoundedCornerShape(percent = 50))
            .background(BloomColors.CreamDeep)
            .border(1.dp, Color.White, RoundedCornerShape(percent = 50))
    ) {
        Box(
            modifier = Modifier
                .fillMaxHeight()
                .fillMaxWidth(exp.coerceIn(0.06f, 1f))
                .clip(RoundedCornerShape(percent = 50))
                .background(
                    Brush.verticalGradient(
                        listOf(BloomColors.LeafLight, BloomColors.LeafGreen)
                    )
                )
        )
    }
}

@Composable
fun CoinCard(
    coins: Int,
    onAddCoins: () -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .height(48.dp)
            .clip(RoundedCornerShape(percent = 50))
            .background(BloomColors.Cream)
            .border(2.dp, Color.White, RoundedCornerShape(percent = 50))
            .padding(start = 2.dp, end = 5.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Image(
            painter = painterResource(R.drawable.ic_coin_gold),
            contentDescription = stringResource(R.string.cd_coin),
            contentScale = ContentScale.Fit,
            modifier = Modifier.size(38.dp)
        )
        Spacer(Modifier.width(2.dp))
        Text(
            text = String.format(Locale.US, "%,d", coins),
            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
            color = BloomColors.Cocoa,
            maxLines = 1
        )
        Spacer(Modifier.width(6.dp))
        Box(
            modifier = Modifier
                .size(30.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(
                    Brush.verticalGradient(
                        listOf(BloomColors.LeafLight, BloomColors.LeafGreen)
                    )
                )
                .border(1.5.dp, Color.White, RoundedCornerShape(9.dp))
                .clickable(onClick = onAddCoins),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "+",
                color = Color.White,
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold
            )
        }
    }
}
