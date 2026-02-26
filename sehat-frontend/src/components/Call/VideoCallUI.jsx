const VideoCallUI = ({
  localStream,
  remoteVideoRef,
  micOn,
  camOn,
  onToggleMic,
  onToggleCam,
  onEnd,
  roleLabel,
}) => {
  return (
    <div className="relative w-full h-[400px] bg-black rounded overflow-hidden mt-4">
      {/* Remote video */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        muted={false}
        className="w-full h-full object-cover"
      />

      {/* Role label */}
      <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
        {roleLabel}
      </div>

      {/* Local preview */}
      {localStream && (
        <video
          autoPlay
          muted
          playsInline
          ref={(el) => el && (el.srcObject = localStream)}
          className="absolute bottom-3 right-3 w-32 h-24 rounded border border-white object-cover"
        />
      )}

      {/* Controls */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-3">
        <button
          onClick={onToggleMic}
          className={`px-3 py-2 rounded text-white ${
            micOn ? "bg-green-600" : "bg-red-600"
          }`}
        >
          🎤
        </button>

        <button
          onClick={onToggleCam}
          className={`px-3 py-2 rounded text-white ${
            camOn ? "bg-green-600" : "bg-red-600"
          }`}
        >
          📷
        </button>

        <button
          onClick={onEnd}
          className="px-4 py-2 bg-red-600 text-white rounded"
        >
          🔴 End
        </button>
      </div>
    </div>
  );
};

export default VideoCallUI;
