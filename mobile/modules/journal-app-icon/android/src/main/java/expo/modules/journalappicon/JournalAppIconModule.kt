package expo.modules.journalappicon

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ShortcutInfo
import android.content.pm.ShortcutManager
import android.graphics.BitmapFactory
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val DEFAULT_ICON = "default"
private const val PHOTO_SHORTCUT_ID = "memory-journal-photo"
private val iconAliases = mapOf(
  DEFAULT_ICON to "JournalIconDefault",
  "JournalIconBlue" to "JournalIconBlue",
  "JournalIconPink" to "JournalIconPink",
  "JournalIconOrange" to "JournalIconOrange",
  "JournalIconGold" to "JournalIconGold",
  "JournalIconTeal" to "JournalIconTeal",
  "JournalIconGreen" to "JournalIconGreen",
  "JournalIconPurple" to "JournalIconPurple",
  "JournalIconSlate" to "JournalIconSlate",
  "JournalIconPorcelain" to "JournalIconPorcelain",
  "JournalIconFrost" to "JournalIconFrost",
  "JournalIconPearl" to "JournalIconPearl",
  "JournalIconCloud" to "JournalIconCloud",
  "JournalIconDusk" to "JournalIconDusk",
  "JournalIconForest" to "JournalIconForest"
)

class JournalAppIconModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("JournalAppIcon")

    AsyncFunction("getIcon") {
      val context = checkNotNull(appContext.reactContext)
      iconAliases.keys.firstOrNull { name ->
        when (context.packageManager.getComponentEnabledSetting(component(context, name))) {
          PackageManager.COMPONENT_ENABLED_STATE_ENABLED -> true
          PackageManager.COMPONENT_ENABLED_STATE_DEFAULT -> name == DEFAULT_ICON
          else -> false
        }
      } ?: DEFAULT_ICON
    }

    AsyncFunction("setIcon") { name: String ->
      val context = checkNotNull(appContext.reactContext)
      val selected = component(context, name)
      val manager = context.packageManager
      val others = iconAliases.keys.filter { it != name }.map { component(context, it) }
      val flags = PackageManager.DONT_KILL_APP

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        val enabled = PackageManager.ComponentEnabledSetting(selected, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, flags)
        val disabled = others.map {
          PackageManager.ComponentEnabledSetting(it, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, flags)
        }
        manager.setComponentEnabledSettings(listOf(enabled) + disabled)
      } else {
        // Enable the new launcher entry first so the app remains launchable throughout.
        manager.setComponentEnabledSetting(selected, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, flags)
        others.forEach { manager.setComponentEnabledSetting(it, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, flags) }
      }
    }

    AsyncFunction("canPinPhotoShortcut") {
      val context = checkNotNull(appContext.reactContext)
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
        context.getSystemService(ShortcutManager::class.java)?.isRequestPinShortcutSupported == true
    }

    AsyncFunction("pinPhotoShortcut") { photoUri: String ->
      check(Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
      val context = checkNotNull(appContext.reactContext)
      val shortcuts = checkNotNull(context.getSystemService(ShortcutManager::class.java))
      check(shortcuts.isRequestPinShortcutSupported) { "Launcher does not support shortcuts" }

      val uri = Uri.parse(photoUri)
      require(uri.scheme == "file") { "Expected a local photo" }
      val bitmap = checkNotNull(BitmapFactory.decodeFile(uri.path)) { "Could not read the photo" }

      // Target the underlying activity so the shortcut survives preset icon changes.
      val defaultLauncher = context.packageManager.getActivityInfo(
        component(context, DEFAULT_ICON),
        PackageManager.MATCH_DISABLED_COMPONENTS
      )
      val target = checkNotNull(defaultLauncher.targetActivity)
      val shortcut = ShortcutInfo.Builder(context, PHOTO_SHORTCUT_ID)
        .setShortLabel("Miliyo")
        .setIcon(Icon.createWithAdaptiveBitmap(bitmap))
        .setIntent(Intent(Intent.ACTION_VIEW).setClassName(context.packageName, target))
        .build()

      if (shortcuts.pinnedShortcuts.any { it.id == PHOTO_SHORTCUT_ID }) {
        check(shortcuts.updateShortcuts(listOf(shortcut))) { "Could not update the shortcut" }
        "updated"
      } else {
        check(shortcuts.requestPinShortcut(shortcut, null)) { "Could not request the shortcut" }
        "requested"
      }
    }
  }

  private fun component(context: Context, name: String): ComponentName {
    val alias = requireNotNull(iconAliases[name]) { "Unknown app icon" }
    return ComponentName(context.packageName, "${context.packageName}.$alias")
  }
}
