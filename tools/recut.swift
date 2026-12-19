// Re-cut a video from an edit list and mix in a sound-effects track (macOS AVFoundation).
// Usage: recut <edit.json> <sfx.wav|-> <project_dir>
// edit.json: {"source": "...mp4", "output": "...mp4", "segments": [{"from": s, "to": s}, ...]}
import AVFoundation
import Foundation

struct Seg: Decodable { let from: Double; let to: Double }
struct Edit: Decodable { let source: String; let output: String; let segments: [Seg] }

let a = CommandLine.arguments
guard a.count >= 4 else { print("usage: recut <edit.json> <sfx.wav|-> <project_dir>"); exit(2) }
let base = URL(fileURLWithPath: a[3])
let edit = try JSONDecoder().decode(Edit.self, from: Data(contentsOf: URL(fileURLWithPath: a[1])))
let src = AVURLAsset(url: base.appendingPathComponent(edit.source))
let sv = src.tracks(withMediaType: .video)[0]
let sa = src.tracks(withMediaType: .audio).first

let comp = AVMutableComposition()
let cv = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
cv.preferredTransform = sv.preferredTransform
let ts: CMTimeScale = 600
var cursor = CMTime.zero
var cuts: [CMTime] = []
for s in edit.segments {
    let r = CMTimeRange(start: CMTime(seconds: s.from, preferredTimescale: ts),
                        end: CMTime(seconds: s.to, preferredTimescale: ts))
    try cv.insertTimeRange(r, of: sv, at: cursor)
    if let sa = sa { try ca.insertTimeRange(r, of: sa, at: cursor) }
    cursor = cursor + r.duration
    cuts.append(cursor)
}
// Short fades on the dialogue track at every cut to avoid clicks
let p = AVMutableAudioMixInputParameters(track: ca)
let f = CMTime(seconds: 0.03, preferredTimescale: ts)
var prev = CMTime.zero
for c in cuts {
    p.setVolumeRamp(fromStartVolume: 0, toEndVolume: 1, timeRange: CMTimeRange(start: prev, duration: f))
    p.setVolumeRamp(fromStartVolume: 1, toEndVolume: 0, timeRange: CMTimeRange(start: c - f, duration: f))
    prev = c
}
var params = [p]
if a[2] != "-" {
    let fx = AVURLAsset(url: URL(fileURLWithPath: a[2]))
    if let ft = fx.tracks(withMediaType: .audio).first {
        let cf = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
        let dur = min(ft.timeRange.duration, cursor)
        try cf.insertTimeRange(CMTimeRange(start: .zero, duration: dur), of: ft, at: .zero)
        params.append(AVMutableAudioMixInputParameters(track: cf))
    }
}
let mix = AVMutableAudioMix(); mix.inputParameters = params

let outURL = base.appendingPathComponent(edit.output)
try? FileManager.default.createDirectory(at: outURL.deletingLastPathComponent(), withIntermediateDirectories: true)
try? FileManager.default.removeItem(at: outURL)
let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality)!
ex.outputURL = outURL; ex.outputFileType = .mp4; ex.audioMix = mix
let sem = DispatchSemaphore(value: 0)
ex.exportAsynchronously { sem.signal() }
sem.wait()
if ex.status == .completed { print("wrote \(edit.output): \(String(format: "%.2f", CMTimeGetSeconds(cursor)))s") }
else { print("export failed: \(String(describing: ex.error))"); exit(1) }
