// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "sounds",
    platforms: [.macOS(.v12), .iOS(.v15), .tvOS(.v15), .watchOS(.v8)],
    products: [
        .library(name: "Sounds", targets: ["Sounds"])
    ],
    targets: [
        .target(name: "Sounds", path: "Sources/Sounds", resources: [.process("Resources")]),
        .testTarget(name: "SoundsTests", dependencies: ["Sounds"], path: "tests/SoundsTests")
    ]
)
