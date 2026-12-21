# 保留 Compose / Navigation 反射相关入口
-keep class androidx.compose.** { *; }
-dontwarn androidx.compose.**

# 本工程业务类无需额外规则
-keepattributes SourceFile,LineNumberTable
