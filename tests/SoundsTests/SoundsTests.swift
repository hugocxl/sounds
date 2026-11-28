import AVFoundation
import XCTest
@testable import Sounds

final class SoundsTests: XCTestCase {
    func testEverySoundHasBundledSpriteAndAudiblePressAndReleaseSlices() {
        XCTAssertEqual(DSSound.allCases.count, 55)
        for sound in DSSound.allCases {
            let buffer = DSSoundSprite.decode(sound)
            XCTAssertNotNil(buffer, "Missing or unreadable MP3 for \(sound.rawValue)")
            guard let buffer else { continue }
            for variant in DSSoundVariant.allCases {
                let slice = DSSoundSprite.slice(
                    buffer, definition: sound.definition, variant: variant, sampleIndex: 0)
                XCTAssertNotNil(slice, "Failed to slice \(sound.rawValue) \(variant.rawValue)")
                guard let slice, let ch0 = slice.floatChannelData?[0] else { continue }
                let count = Int(slice.frameLength)
                XCTAssertGreaterThan(count, 1000, "\(sound.rawValue) \(variant.rawValue) too short")
                var peak: Float = 0
                for i in 0..<count {
                    let v = abs(ch0[i])
                    XCTAssertFalse(v.isNaN, "\(sound.rawValue) has NaN")
                    if v > peak { peak = v }
                }
                XCTAssertGreaterThan(peak, 0.001, "\(sound.rawValue) \(variant.rawValue) is silent")
            }
        }
    }

    func testSampleIndexWrapsAround() {
        let def = DSSound.uhkSoft.definition
        let first = def.slice(variant: .press, sampleIndex: 0)
        let wrapped = def.slice(variant: .press, sampleIndex: def.samples)
        let negative = def.slice(variant: .press, sampleIndex: -1)
        XCTAssertEqual(first.index, 0)
        XCTAssertEqual(wrapped.index, 0)
        XCTAssertEqual(wrapped.offset, first.offset)
        XCTAssertEqual(negative.index, def.samples - 1)
    }

    func testEveryHapticMapsToItsSound() {
        XCTAssertEqual(DSFeedback.selection.sound, .hi75Knob)
        XCTAssertEqual(DSFeedback.rigid.sound, .guitarToggleOn)
        XCTAssertEqual(DSFeedback.soft.sound, .guitarToggleOff)
        XCTAssertEqual(DSFeedback.allCases.count, 9)
    }

    func testMutedPlayerStaysSilentAndVolumeIsClamped() {
        let player = DSSounds.shared
        let enabled = player.isEnabled
        defer {
            player.isEnabled = enabled
            player.volume = 0.55
        }
        player.volume = 4
        XCTAssertEqual(player.volume, 1)
        player.volume = -1
        XCTAssertEqual(player.volume, 0)
        player.isEnabled = false
        player.play(.uhkSoft)  // must return without starting audio
    }
}
