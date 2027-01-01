import ExpoModulesCore
import UIKit

public final class JournalAppIconModule: Module {
  public func definition() -> ModuleDefinition {
    Name("JournalAppIcon")

    AsyncFunction("getIcon") { () -> String? in
      let app = UIApplication.shared
      return app.supportsAlternateIcons ? app.alternateIconName ?? "default" : nil
    }.runOnQueue(.main)

    AsyncFunction("setIcon") { (name: String, promise: Promise) in
      let app = UIApplication.shared
      guard app.supportsAlternateIcons else {
        promise.reject("ERR_APP_ICON_UNAVAILABLE", "This build does not support alternate app icons.")
        return
      }
      let iconName = name == "default" ? nil : name
      if app.alternateIconName == iconName {
        promise.resolve()
        return
      }
      app.setAlternateIconName(iconName) { error in
        if let error {
          promise.reject("ERR_APP_ICON_CHANGE", error.localizedDescription)
        } else {
          promise.resolve()
        }
      }
    }.runOnQueue(.main)
  }
}
