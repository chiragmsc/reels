// Joins rendered JPEG frames + audio.wav into an H.264/AAC MP4 using macOS AVFoundation.
// Usage: encode <frames_dir> <out.mp4> [fps]
// Frames must be named f00000.jpg, f00001.jpg, ... ; audio.wav in the same folder is optional.
import AVFoundation
import ImageIO

let args = CommandLine.arguments
guard args.count >= 3 else { print("usage: encode <frames_dir> <out.mp4> [fps]"); exit(2) }
let dir = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
let fps = Int32(args.count > 3 ? args[3] : "30") ?? 30
let W = 1080, H = 1920

let frames = try FileManager.default.contentsOfDirectory(atPath: dir.path)
    .filter { $0.hasPrefix("f") && $0.hasSuffix(".jpg") }.sorted()
guard !frames.isEmpty else { print("no frames in \(dir.path)"); exit(1) }
try? FileManager.default.removeItem(at: outURL)

let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
let vIn = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: W, AVVideoHeightKey: H,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 10_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
    ],
])
vIn.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: vIn, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H,
])
writer.add(vIn)

// Optional audio track
let wavURL = dir.appendingPathComponent("audio.wav")
var aIn: AVAssetWriterInput? = nil
var reader: AVAssetReader? = nil
var rOut: AVAssetReaderTrackOutput? = nil
if FileManager.default.fileExists(atPath: wavURL.path) {
    let asset = AVURLAsset(url: wavURL)
    if let track = asset.tracks(withMediaType: .audio).first {
        reader = try AVAssetReader(asset: asset)
        rOut = AVAssetReaderTrackOutput(track: track, outputSettings: [
            AVFormatIDKey: kAudioFormatLinearPCM, AVLinearPCMBitDepthKey: 16,
            AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false,
        ])
        reader!.add(rOut!)
        let a = AVAssetWriterInput(mediaType: .audio, outputSettings: [
            AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100,
            AVNumberOfChannelsKey: 2, AVEncoderBitRateKey: 192_000,
        ])
        a.expectsMediaDataInRealTime = false
        writer.add(a)
        aIn = a
    }
}

guard writer.startWriting() else { print("FAILED to start:", writer.error as Any); exit(1) }
writer.startSession(atSourceTime: .zero)
reader?.startReading()

let group = DispatchGroup()
var idx = 0
group.enter()
vIn.requestMediaDataWhenReady(on: DispatchQueue(label: "video")) {
    while vIn.isReadyForMoreMediaData {
        if idx >= frames.count { vIn.markAsFinished(); group.leave(); return }
        autoreleasepool {
            let url = dir.appendingPathComponent(frames[idx])
            guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
                  let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { fatalError("bad frame \(url.path)") }
            var pb: CVPixelBuffer?
            CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
            let buf = pb!
            CVPixelBufferLockBaseAddress(buf, [])
            let ctx = CGContext(data: CVPixelBufferGetBaseAddress(buf), width: W, height: H, bitsPerComponent: 8,
                                bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: CGColorSpaceCreateDeviceRGB(),
                                bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
            ctx.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
            CVPixelBufferUnlockBaseAddress(buf, [])
            adaptor.append(buf, withPresentationTime: CMTime(value: CMTimeValue(idx), timescale: fps))
        }
        idx += 1
    }
}
if let a = aIn, let ro = rOut {
    group.enter()
    a.requestMediaDataWhenReady(on: DispatchQueue(label: "audio")) {
        while a.isReadyForMoreMediaData {
            if let sb = ro.copyNextSampleBuffer() { a.append(sb) } else { a.markAsFinished(); group.leave(); return }
        }
    }
}
group.wait()
writer.endSession(atSourceTime: CMTime(value: CMTimeValue(frames.count), timescale: fps))
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed { print("FAILED:", writer.error as Any); exit(1) }
print("wrote \(outURL.lastPathComponent): \(frames.count) frames, \(String(format: "%.2f", Double(frames.count) / Double(fps)))s, audio: \(aIn != nil ? "yes" : "no")")
