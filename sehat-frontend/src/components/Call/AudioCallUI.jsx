const AudioCallUI = ({ callState, onCall, onAccept, onReject, onEnd }) => {
  return (
    <div className="p-3 border rounded mt-3 bg-gray-50">
      {/* {callState === "IDLE" && (
        <button
          onClick={onCall}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          📞 Start Audio Call
        </button>
      )} */}

      {callState === "IDLE" && (
        <div className="flex gap-3">
          <button
            onClick={() => onCall("audio")}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            🎧 Audio Call
          </button>

          <button
            onClick={() => onCall("video")}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            📹 Video Call
          </button>
        </div>
      )}

      {callState === "CALLING" && (
        <div className="flex items-center gap-3">
          <span className="text-sm">⏳ Calling…</span>
          <button
            onClick={onEnd}
            className="bg-red-600 text-white px-3 py-1 rounded"
          >
            Cancel
          </button>
        </div>
      )}

      {callState === "RINGING" && (
        <div className="flex gap-3">
          <button
            onClick={onAccept}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            📞 Accept
          </button>
          <button
            onClick={onReject}
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            ❌ Reject
          </button>
        </div>
      )}

      {callState === "IN_CALL" && (
        <button
          onClick={onEnd}
          className="bg-red-700 text-white px-4 py-2 rounded"
        >
          🔴 End Call
        </button>
      )}

      {callState === "ENDED" && (
        <p className="text-sm text-gray-500">Call ended.</p>
      )}
    </div>
  );
};

export default AudioCallUI;
