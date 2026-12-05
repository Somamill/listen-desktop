import AppKit

// Open Groove. The shared master supplies Finder, the Dock, About and the web shell.
let size = 1024
let bitmap = NSBitmapImageRep(
    bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)

func color(_ hex: UInt32) -> NSColor {
    NSColor(srgbRed: CGFloat((hex >> 16) & 255) / 255,
            green: CGFloat((hex >> 8) & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: 1)
}

let tile = NSBezierPath(
    roundedRect: NSRect(x: 64, y: 64, width: 896, height: 896),
    xRadius: 201, yRadius: 201
)
color(0xF6F2E9).setFill()
tile.fill()
color(0xCBC7BC).setStroke()
tile.lineWidth = 7
tile.stroke()

let groove = NSBezierPath()
groove.appendArc(withCenter: NSPoint(x: 512, y: 512), radius: 223, startAngle: 80, endAngle: 359)
groove.lineWidth = 96
groove.lineCapStyle = .round
let cobalt = color(0x244AAE)
cobalt.setStroke()
groove.stroke()
cobalt.setFill()
NSBezierPath(ovalIn: NSRect(x: 422, y: 422, width: 180, height: 180)).fill()

let png = bitmap.representation(using: .png, properties: [:])!
try png.write(to: URL(fileURLWithPath: CommandLine.arguments[1]))
