import Vision
import Foundation
for file in CommandLine.arguments.dropFirst() {
 let request = VNRecognizeTextRequest()
 request.recognitionLevel = .accurate
 try VNImageRequestHandler(url: URL(fileURLWithPath:file)).perform([request])
 print(file)
 for item in request.results ?? [] {
 let b=item.boundingBox
 print(Int(b.minX*1376),Int((1-b.maxY)*768),Int(b.width*1376),Int(b.height*768),item.topCandidates(1)[0].string)
 }
}
