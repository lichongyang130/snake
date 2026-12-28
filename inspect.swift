import Foundation
import Vision
for path in CommandLine.arguments.dropFirst() {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = false
    try VNImageRequestHandler(url: URL(fileURLWithPath: path)).perform([request])
    print(path, (request.results ?? []).compactMap { item -> String? in
        guard let text = item.topCandidates(1).first?.string else {return nil}
        let box = item.boundingBox
        return "\(Int(box.minX*1376)),\(Int((1-box.maxY)*768)):\(text)"
    }.joined(separator:" "))
}
