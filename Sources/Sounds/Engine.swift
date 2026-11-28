import AVFoundation
import Foundation

#if canImport(UIKit) && !os(watchOS) && !os(tvOS)
    import UIKit
#elseif canImport(AppKit)
    import AppKit
#endif

// Native playback engine for @hugocxl/sounds. Plays multi-sampled MP3 sprites
// recorded by Josh W. Comeau (https://buttons.joshwcomeau.com, MIT License),
// bundled in Resources/. Each sprite holds 4–8 press/release pairs on a 1s grid.

/// The two moments a button or switch makes a sound.
public enum DSSoundVariant: String, CaseIterable, Sendable {
    case press
    case release

    /// Offset within each 1-second sprite slot, in seconds.
    public var slotOffset: Double { self == .press ? 0.0 : 0.2 }

    /// Slice duration, in seconds.
    public var duration: Double { self == .press ? 0.19 : 0.79 }
}

/// Metadata for one recorded sound sprite.
public struct DSSoundDefinition: Sendable, Hashable {
    public let group: DSSoundGroup
    public let title: String
    public let description: String
    /// Number of recorded press/release sample pairs in the sprite.
    public let samples: Int

    public init(group: DSSoundGroup, title: String, description: String = "", samples: Int) {
        self.group = group
        self.title = title
        self.description = description
        self.samples = samples
    }

    /// Compute the sprite start offset and duration (in seconds) for a sample index.
    public func slice(variant: DSSoundVariant = .press, sampleIndex: Int = 0) -> (
        offset: Double, duration: Double, index: Int
    ) {
        let count = max(1, samples)
        let index = ((sampleIndex % count) + count) % count
        let base = Double(index + 1)
        return (base + variant.slotOffset, variant.duration, index)
    }
}

/// Decodes and slices bundled MP3 sprites into PCM buffers.
public enum DSSoundSprite {
    /// Locate the bundled `.mp3` file for a sound.
    public static func url(for sound: DSSound) -> URL? {
        Bundle.module.url(forResource: sound.rawValue, withExtension: "mp3")
    }

    /// Decode a full sprite `.mp3` into a PCM buffer.
    public static func decode(_ sound: DSSound) -> AVAudioPCMBuffer? {
        guard let url = url(for: sound),
            let file = try? AVAudioFile(forReading: url)
        else { return nil }
        let format = file.processingFormat
        let capacity = AVAudioFrameCount(file.length)
        guard capacity > 0,
            let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: capacity)
        else { return nil }
        do {
            try file.read(into: buffer)
            return buffer
        } catch {
            return nil
        }
    }

    /// Slice one press or release sample out of a decoded sprite buffer.
    public static func slice(
        _ buffer: AVAudioPCMBuffer,
        definition: DSSoundDefinition,
        variant: DSSoundVariant = .press,
        sampleIndex: Int = 0,
        gain: Double = 1
    ) -> AVAudioPCMBuffer? {
        let (offset, duration, _) = definition.slice(variant: variant, sampleIndex: sampleIndex)
        let sampleRate = buffer.format.sampleRate
        let startFrame = Int(offset * sampleRate)
        let totalFrames = Int(buffer.frameLength)
        guard startFrame < totalFrames else { return nil }
        let requested = Int((duration * sampleRate).rounded(.up))
        let count = min(requested, totalFrames - startFrame)
        guard count > 0,
            let out = AVAudioPCMBuffer(
                pcmFormat: buffer.format, frameCapacity: AVAudioFrameCount(count)),
            let srcChannels = buffer.floatChannelData,
            let dstChannels = out.floatChannelData
        else { return nil }
        out.frameLength = AVAudioFrameCount(count)
        let channelCount = Int(buffer.format.channelCount)
        let scale = Float(gain)
        for ch in 0..<channelCount {
            let src = srcChannels[ch].advanced(by: startFrame)
            let dst = dstChannels[ch]
            if scale == 1 {
                dst.update(from: src, count: count)
            } else {
                for i in 0..<count { dst[i] = src[i] * scale }
            }
        }
        return out
    }
}

/// Plays recorded interface sounds. Sound confirms what the hand did: a press, a toggle, a detent,
/// a key, an overlay opening, the result of an action. It never carries information alone, and
/// people can turn it off with `isEnabled`.
public final class DSSounds: @unchecked Sendable {
    public static let shared = DSSounds()

    private let lock = NSLock()
    private var engine: AVAudioEngine?
    private var players: [AVAudioPlayerNode] = []
    private var playerFormat: AVAudioFormat?
    private var next = 0
    private var cache: [DSSound: AVAudioPCMBuffer] = [:]
    private var lastIndex: [String: Int] = [:]
    private var _enabled = true
    private var _volume = 0.55

    /// Whether sounds play. On by default; offer people a setting.
    public var isEnabled: Bool {
        get { lock.withLock { _enabled } }
        set { lock.withLock { _enabled = newValue } }
    }

    /// Volume of every sound, from 0 to 1. The default is 0.55, as on the web.
    public var volume: Double {
        get { lock.withLock { _volume } }
        set { lock.withLock { _volume = min(1, max(0, newValue)) } }
    }

    /// Decode and cache a sound sprite ahead of time so the first press has zero I/O latency.
    public func preload(_ sound: DSSound) {
        _ = cachedBuffer(for: sound)
    }

    /// Play a sound now. Returns at once and never throws.
    public func play(
        _ sound: DSSound,
        variant: DSSoundVariant = .press,
        sampleIndex: Int? = nil
    ) {
        let (enabled, volume) = lock.withLock { (_enabled, _volume) }
        guard enabled, volume > 0 else { return }
        guard let full = cachedBuffer(for: sound) else { return }
        let index = pickIndex(for: sound, variant: variant, explicit: sampleIndex)
        guard
            let slice = DSSoundSprite.slice(
                full, definition: sound.definition, variant: variant, sampleIndex: index,
                gain: volume)
        else { return }
        lock.withLock {
            guard let player = player(matching: slice.format) else { return }
            player.scheduleBuffer(slice, at: nil, options: .interrupts)
            if !player.isPlaying { player.play() }
        }
    }

    /// Play the press (down) variant of a sound.
    public func press(_ sound: DSSound, sampleIndex: Int? = nil) {
        play(sound, variant: .press, sampleIndex: sampleIndex)
    }

    /// Play the release (up) variant of a sound.
    public func release(_ sound: DSSound, sampleIndex: Int? = nil) {
        play(sound, variant: .release, sampleIndex: sampleIndex)
    }

    /// Play the sound for a haptic, and tap the trackpad or the device where it can.
    public func haptic(_ kind: DSFeedback) {
        play(kind.sound)
        #if canImport(UIKit) && !os(watchOS) && !os(tvOS) && !os(visionOS)
            DispatchQueue.main.async {
                switch kind {
                case .selection: UISelectionFeedbackGenerator().selectionChanged()
                case .success: UINotificationFeedbackGenerator().notificationOccurred(.success)
                case .warning: UINotificationFeedbackGenerator().notificationOccurred(.warning)
                case .error: UINotificationFeedbackGenerator().notificationOccurred(.error)
                case .light: UIImpactFeedbackGenerator(style: .light).impactOccurred()
                case .medium: UIImpactFeedbackGenerator(style: .medium).impactOccurred()
                case .heavy: UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
                case .rigid: UIImpactFeedbackGenerator(style: .rigid).impactOccurred()
                case .soft: UIImpactFeedbackGenerator(style: .soft).impactOccurred()
                }
            }
        #elseif canImport(AppKit)
            DispatchQueue.main.async {
                let pattern: NSHapticFeedbackManager.FeedbackPattern =
                    kind == .selection
                    ? .alignment : kind == .rigid || kind == .soft ? .levelChange : .generic
                NSHapticFeedbackManager.defaultPerformer.perform(pattern, performanceTime: .now)
            }
        #endif
    }

    private func cachedBuffer(for sound: DSSound) -> AVAudioPCMBuffer? {
        if let existing = lock.withLock({ cache[sound] }) { return existing }
        guard let decoded = DSSoundSprite.decode(sound) else { return nil }
        lock.withLock { cache[sound] = decoded }
        return decoded
    }

    private func pickIndex(for sound: DSSound, variant: DSSoundVariant, explicit: Int?) -> Int {
        if let explicit { return explicit }
        let count = sound.definition.samples
        guard count > 1 else { return 0 }
        let key = "\(sound.rawValue):\(variant.rawValue)"
        return lock.withLock {
            let prev = lastIndex[key]
            var next = Int.random(in: 0..<count)
            if next == prev { next = (next + 1 + Int.random(in: 0..<(count - 1))) % count }
            lastIndex[key] = next
            return next
        }
    }

    /// A round-robin pool of players, so overlapping sounds never cut each other off.
    private func player(matching format: AVAudioFormat) -> AVAudioPlayerNode? {
        if engine == nil || playerFormat != format {
            engine?.stop()
            players.removeAll()
            let engine = AVAudioEngine()
            for _ in 0..<6 {
                let node = AVAudioPlayerNode()
                engine.attach(node)
                engine.connect(node, to: engine.mainMixerNode, format: format)
                players.append(node)
            }
            engine.prepare()
            self.engine = engine
            self.playerFormat = format
        }
        guard let engine else { return nil }
        if !engine.isRunning {
            do { try engine.start() } catch { return nil }
        }
        defer { next = (next + 1) % players.count }
        return players[next]
    }
}

extension DSSound {
    /// Play this sound with the shared player.
    public func play(_ variant: DSSoundVariant = .press) {
        DSSounds.shared.play(self, variant: variant)
    }

    /// Play the press (down) variant of this sound.
    public func press() { DSSounds.shared.press(self) }

    /// Play the release (up) variant of this sound.
    public func release() { DSSounds.shared.release(self) }
}
