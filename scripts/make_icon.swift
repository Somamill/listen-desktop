import AppKit

let size = 1024
let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: size, pixelsHigh: size,
                              bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                              colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
NSGraphicsContext.current?.imageInterpolation = .high

func ink(_ hex: UInt32) -> NSColor {
    NSColor(srgbRed: CGFloat(hex >> 16 & 255) / 255, green: CGFloat(hex >> 8 & 255) / 255,
            blue: CGFloat(hex & 255) / 255, alpha: 1)
}

let tile = NSBezierPath(roundedRect: NSRect(x: 64, y: 64, width: 896, height: 896),
                        xRadius: 203, yRadius: 203)
NSGradient(colors: [ink(0xFFF3E3), ink(0xDDCEF6), ink(0xA89ACF)])!.draw(in: tile, angle: -54)
ink(0xFFFFFF).withAlphaComponent(0.75).setStroke()
tile.lineWidth = 5
tile.stroke()

let halo = NSBezierPath(ovalIn: NSRect(x: 236, y: 225, width: 552, height: 552))
ink(0xFDF2F8).withAlphaComponent(0.58).setFill()
halo.fill()

let band = NSBezierPath()
band.move(to: NSPoint(x: 299, y: 458))
band.curve(to: NSPoint(x: 512, y: 703), controlPoint1: NSPoint(x: 299, y: 610),
           controlPoint2: NSPoint(x: 376, y: 703))
band.curve(to: NSPoint(x: 725, y: 458), controlPoint1: NSPoint(x: 648, y: 703),
           controlPoint2: NSPoint(x: 725, y: 610))
band.lineWidth = 39
band.lineCapStyle = .round
ink(0x493363).setStroke()
band.stroke()

for x in [278, 646] {
    let pad = NSBezierPath(roundedRect: NSRect(x: x, y: 355, width: 100, height: 146),
                           xRadius: 49, yRadius: 49)
    NSGradient(starting: ink(0x775892), ending: ink(0x493363))!.draw(in: pad, angle: -85)
}

let smile = NSBezierPath()
smile.move(to: NSPoint(x: 458, y: 436))
smile.curve(to: NSPoint(x: 566, y: 436), controlPoint1: NSPoint(x: 478, y: 394),
            controlPoint2: NSPoint(x: 546, y: 394))
smile.lineWidth = 22
smile.lineCapStyle = .round
ink(0x9B5A72).setStroke()
smile.stroke()
for x in [445, 553] {
    let eye = NSBezierPath(ovalIn: NSRect(x: x, y: 488, width: 26, height: 26))
    ink(0x493363).setFill()
    eye.fill()
}

let png = bitmap.representation(using: .png, properties: [:])!
try png.write(to: URL(fileURLWithPath: CommandLine.arguments[1]))
