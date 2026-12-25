import XCTest
// Captures des stores : vraie appli GTA 6 Facile installée sur le simulateur, écran entier du simulateur (barre d'état comprise).
final class CapturesTests: XCTestCase {
  func testCaptures() throws {
    let dossier = ProcessInfo.processInfo.environment["DOSSIER"] ?? NSTemporaryDirectory()
    let app = XCUIApplication(bundleIdentifier: "fr.gta6facile.app")
    let sb = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    func photo(_ nom: String) {
      let d = XCUIScreen.main.screenshot().pngRepresentation
      try? d.write(to: URL(fileURLWithPath: dossier).appendingPathComponent(nom + ".png"))
      print("capture \(nom) : \(d.count) octets")
    }
    func ouvrir(_ lien: String, _ attente: UInt32) {
      XCUIDevice.shared.system.open(URL(string: "fr.gta6facile.app://" + lien)!)
      for l in ["Open", "Ouvrir"] { let b = sb.buttons[l]; if b.waitForExistence(timeout: 4) { b.tap(); break } }
      XCTAssertTrue(app.wait(for: .runningForeground, timeout: 15), "appli au premier plan")
      sleep(attente)
    }
    app.launch()
    XCTAssertTrue(app.wait(for: .runningForeground, timeout: 30))
    sleep(12)
    // première ouverture : écran de bienvenue, passé comme le ferait l'utilisateur
    let passer = app.buttons["Passer"]
    if passer.waitForExistence(timeout: 20) { passer.tap(); sleep(4) } else { print("bienvenue absente") }
    photo("1-accueil")
    ouvrir("carte/index.html", 10); photo("2-carte")
    ouvrir("index.html#/missions", 6); photo("3-missions")
    ouvrir("index.html#/collections", 15)
    // vignettes en chargement différé (loading="lazy") : léger défilement aller-retour, puis attente du décodage
    app.swipeUp(velocity: .slow); sleep(2); app.swipeDown(velocity: .slow); sleep(8); photo("4-collections")
    ouvrir("index.html#/astuces", 6); photo("5-astuces")
    ouvrir("index.html#/profil", 6); photo("6-profil")
  }
}
